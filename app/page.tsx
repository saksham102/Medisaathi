import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  hasValidLocalPatientSession,
  getLocalPatientId,
  SESSION_COOKIE,
} from "@/lib/local-auth";
import { getPatientProfile } from "@/lib/patient-profile-storage";
import {
  getVitals,
  getMedicines,
  getReports,
  getAppointments,
} from "@/lib/medisaathi-store";
import DashboardClient from "@/app/components/DashboardClient";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-5 py-8 text-[#2D2525]">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B4232F] border-t-transparent" />
            <p className="text-sm font-semibold text-[#6D625D]">
              Loading your dashboard...
            </p>
          </div>
        </main>
      }
    >
      <AuthenticatedHome />
    </Suspense>
  );
}

async function AuthenticatedHome() {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;

  if (!(await hasValidLocalPatientSession(session))) {
    redirect("/patient/login");
  }

  const patientId = (await getLocalPatientId(session)) || "local-patient";

  const profile = await getPatientProfile(patientId);
  const vitals = getVitals(patientId);
  const medicines = getMedicines(patientId);
  const reports = getReports(patientId);
  const appointments = getAppointments(patientId);

  return (
    <DashboardClient
      initialProfile={profile}
      initialVitals={vitals}
      initialMedicines={medicines}
      initialReports={reports}
      initialAppointments={appointments}
    />
  );
}
