import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import { redeemPatientDoctorConsent } from "@/lib/doctor-consent-store";
import {
  createLocalDoctorSessionToken,
  OTP_CHALLENGE_COOKIE,
  SESSION_COOKIE,
} from "@/lib/local-auth";

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function constantTimeEqual(left: string, right: string) {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return jsonError("Local doctor sign-in is disabled outside development.", 404);
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return jsonError("Send doctor sign-in details as JSON.", 415);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return jsonError("The request body is not valid JSON.", 400);
    }
    throw error;
  }

  if (
    !isObject(body) ||
    Object.keys(body).some(
      (key) => key !== "doctorId" && key !== "password" && key !== "consentCode",
    ) ||
    typeof body.doctorId !== "string" ||
    typeof body.password !== "string" ||
    typeof body.consentCode !== "string" ||
    body.doctorId.length > 64 ||
    body.password.length > 256 ||
    !/^\d{8}$/.test(body.consentCode)
  ) {
    return jsonError("Enter a doctor ID, password, and the patient's 8-digit access code.", 400);
  }

  const approvedDoctorId = process.env.LOCAL_DOCTOR_ID;
  const approvedDoctorPassword = process.env.LOCAL_DOCTOR_PASSWORD;
  if (
    !approvedDoctorId ||
    !/^[A-Za-z0-9._-]{3,64}$/.test(approvedDoctorId) ||
    !approvedDoctorPassword ||
    approvedDoctorPassword.length < 16
  ) {
    return jsonError(
      "Doctor sign-in is not configured. Set LOCAL_DOCTOR_ID and a 16-character LOCAL_DOCTOR_PASSWORD in .env.local.",
      503,
    );
  }

  if (
    !constantTimeEqual(body.doctorId, approvedDoctorId) ||
    !constantTimeEqual(body.password, approvedDoctorPassword)
  ) {
    return jsonError("Doctor credentials are not valid.", 401);
  }

  let consent:
    | { ok: true; consentId: string; patientId: string; expiresAt: number }
    | { ok: false };
  try {
    consent = await redeemPatientDoctorConsent(body.consentCode, approvedDoctorId);
  } catch (error) {
    console.error("Could not verify patient doctor-access code.", error);
    return jsonError("Patient permission could not be verified. Try again later.", 503);
  }

  if (!consent.ok) {
    return jsonError(
      "The patient access code is invalid, expired, or has already been used.",
      401,
    );
  }

  try {
    const token = await createLocalDoctorSessionToken(
      approvedDoctorId,
      consent.patientId,
      consent.consentId,
      consent.expiresAt,
    );
    const cookieStore = await cookies();
    cookieStore.delete(OTP_CHALLENGE_COOKIE);
    cookieStore.set(SESSION_COOKIE, token, {
      httpOnly: true,
      maxAge: 30 * 60,
      path: "/",
      sameSite: "strict",
      secure: false,
    });

    return Response.json(
      { message: "Doctor sign-in completed with patient permission." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not create doctor session.", error);
    return jsonError("Doctor session could not be created. Check local configuration.", 500);
  }
}
