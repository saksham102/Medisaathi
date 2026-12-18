import { cookies } from "next/headers";

import { createPatientDoctorConsent, revokePatientDoctorConsent } from "@/lib/doctor-consent-store";
import { getLocalPatientId, SESSION_COOKIE } from "@/lib/local-auth";

async function getPatientId() {
  const cookieStore = await cookies();
  return getLocalPatientId(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return Response.json({ error: "Local doctor access is disabled." }, { status: 404 });
  }

  const patientId = await getPatientId();
  if (!patientId) {
    return Response.json({ error: "Sign in as the patient to grant access." }, { status: 401 });
  }

  try {
    const consent = await createPatientDoctorConsent(patientId);
    return Response.json(
      { code: consent.code, expiresAt: consent.expiresAt },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error("Could not create patient doctor-access code.", error);
    return Response.json(
      { error: "Could not create a doctor-access code. Check local storage and try again." },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  if (process.env.NODE_ENV !== "development") {
    return Response.json({ error: "Local doctor access is disabled." }, { status: 404 });
  }

  const patientId = await getPatientId();
  if (!patientId) {
    return Response.json({ error: "Sign in as the patient to revoke access." }, { status: 401 });
  }

  try {
    await revokePatientDoctorConsent(patientId);
    return Response.json(
      { message: "Pending code and active doctor access have been revoked." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not revoke patient doctor access.", error);
    return Response.json(
      { error: "Could not revoke doctor access. Check local storage and try again." },
      { status: 500 },
    );
  }
}
