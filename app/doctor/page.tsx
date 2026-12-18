import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  Activity,
  CalendarDays,
  FileText,
  Pill,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { getLocalDoctorAccess, SESSION_COOKIE } from "@/lib/local-auth";
import { getPatientProfile } from "@/lib/patient-profile-storage";
import {
  getAppointments,
  getMedicines,
  getReports,
  getVitals,
} from "@/lib/medisaathi-store";

export default async function DoctorDashboardPage() {
  const cookieStore = await cookies();
  const access = await getLocalDoctorAccess(
    cookieStore.get(SESSION_COOKIE)?.value,
  );
  if (!access) {
    redirect("/patient/login");
  }

  const [profile, vitals, medicines, reports, appointments] = await Promise.all([
    getPatientProfile(access.patientId),
    Promise.resolve(getVitals(access.patientId)),
    Promise.resolve(getMedicines(access.patientId)),
    Promise.resolve(getReports(access.patientId)),
    Promise.resolve(getAppointments(access.patientId)),
  ]);
  const accessEndsAt = new Date(access.expiresAt).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B4232F] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B4232F]">
                Doctor portal
              </p>
              <h1 className="text-xl font-black text-slate-900">
                Patient records
              </h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-slate-500">
              Access ends at {accessEndsAt}
            </p>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>

        <p className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
          Read-only local prototype. Patient identity and doctor credentials are not
          verified in the real world. Access was granted with a one-time patient code
          and may be revoked from the patient profile.
        </p>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-[#B4232F]">
              <UserRound className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {profile?.fullName || "Patient profile"}
              </h2>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                <span>Blood group: {profile?.bloodGroup || "Not recorded"}</span>
                <span>Gender: {profile?.gender || "Not recorded"}</span>
              </div>
              <p className="mt-2 text-sm text-slate-700">
                Allergies: {profile?.allergies || "None recorded"}
              </p>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#B4232F]" />
              <h2 className="text-lg font-bold text-slate-900">Health readings</h2>
            </div>
            {vitals.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {vitals.slice(0, 10).map((vital) => (
                  <li
                    key={vital.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <span className="font-semibold text-slate-800">{vital.label}</span>
                    <span className="text-slate-600">
                      {vital.value} {vital.unit}
                    </span>
                    <span className="text-xs text-slate-500">{vital.recordedAt}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No readings recorded.</p>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Pill className="h-5 w-5 text-[#B4232F]" />
              <h2 className="text-lg font-bold text-slate-900">Medicines</h2>
            </div>
            {medicines.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {medicines.slice(0, 10).map((medicine) => (
                  <li key={medicine.id} className="py-3">
                    <p className="font-semibold text-slate-800">{medicine.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {medicine.dose} · {medicine.timing} · {medicine.instruction}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No medicines recorded.</p>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#B4232F]" />
              <h2 className="text-lg font-bold text-slate-900">Reports</h2>
            </div>
            {reports.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {reports.slice(0, 10).map((report) => (
                  <li
                    key={report.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">{report.title}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {report.category} · {report.date} · {report.labName}
                      </p>
                      <p className="mt-1 text-xs text-amber-800">
                        {report.fileMimeType ? "Not independently verified" : "Example record"}
                      </p>
                    </div>
                    {report.fileMimeType ? (
                      <a
                        href={`/api/patient/reports/${encodeURIComponent(report.id)}/file`}
                        className="text-xs font-bold text-[#B4232F] hover:underline"
                      >
                        Download
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">No file</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No reports recorded.</p>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#B4232F]" />
              <h2 className="text-lg font-bold text-slate-900">Visits and appointments</h2>
            </div>
            {appointments.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {appointments.slice(0, 10).map((appointment) => (
                  <li key={appointment.id} className="py-3">
                    <p className="font-semibold text-slate-800">
                      {appointment.doctorName} · {appointment.specialty}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {appointment.date} at {appointment.time} · {appointment.hospital}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">
                No visits or appointments recorded.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
