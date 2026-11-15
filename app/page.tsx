import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

import {
  hasValidLocalPatientSession,
  SESSION_COOKIE,
} from "@/lib/local-auth";

const readings = [
  { label: "Blood Pressure", value: "120/80", unit: "mmHg", status: "Normal" },
  { label: "Blood Sugar", value: "98", unit: "mg/dL", status: "Normal" },
  { label: "Heart Rate", value: "72", unit: "bpm", status: "Normal" },
];

const medicines = [
  { name: "Vitamin D3", dose: "1 tablet · After breakfast", time: "Today, 9:00 AM" },
  { name: "Metformin", dose: "500 mg · After dinner", time: "Today, 8:00 PM" },
];

const reports = [
  { name: "Blood Test Report", date: "12 Nov 2026", type: "PDF" },
  { name: "Blood Pressure Checkup", date: "08 Nov 2026", type: "Reading" },
];

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background px-5 py-8 text-foreground">
          Checking patient access...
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

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-xl font-bold text-primary">
            MediSaathi
          </Link>
          <nav className="hidden gap-6 text-sm text-muted sm:flex">
            <a href="#readings" className="hover:text-primary">Health readings</a>
            <a href="#medicines" className="hover:text-primary">Medicines</a>
            <a href="#reports" className="hover:text-primary">Reports</a>
          </nav>
          <Link
            href="/patient/profile"
            className="rounded-full bg-soft px-4 py-2 text-sm font-medium text-primary hover:bg-[#F2DDDB]"
          >
            My profile
          </Link>
          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              className="rounded-full border border-border px-4 py-2 text-sm font-medium text-muted hover:border-primary hover:text-primary"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8">
        <section className="mb-8">
          <p className="text-sm font-medium text-primary">PATIENT DASHBOARD</p>
          <h1 className="mt-2 text-3xl font-bold">Your health overview</h1>
          <p className="mt-2 text-muted">
            Your health information and updates in one place.
          </p>
        </section>

        <section id="readings" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {readings.map((reading) => (
            <article key={reading.label} className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <p className="text-sm text-muted">{reading.label}</p>
              <p className="mt-3 text-3xl font-bold">
                {reading.value} <span className="text-sm font-medium text-muted">{reading.unit}</span>
              </p>
              <p className="mt-3 text-sm text-emerald-700">
                {reading.status} <span className="text-muted">· Illustrative reading</span>
              </p>
            </article>
          ))}
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section id="medicines" className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">My medicines</h2>
              <span className="text-sm text-muted">Illustrative information</span>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {medicines.map((medicine) => (
                <li key={medicine.name} className="py-4">
                  <p className="font-medium">{medicine.name}</p>
                  <p className="mt-1 text-sm text-muted">{medicine.dose}</p>
                  <p className="mt-1 text-xs text-primary">{medicine.time}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="reports" className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent reports</h2>
              <span className="text-sm text-muted">Illustrative information</span>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {reports.map((report) => (
                <li key={report.name} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-medium">{report.name}</p>
                    <p className="mt-1 text-sm text-muted">{report.date}</p>
                  </div>
                  <span className="rounded-full bg-soft px-3 py-1 text-xs font-medium text-primary">
                    {report.type}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <p className="mt-6 rounded-xl bg-soft p-4 text-sm text-primary">
          Illustrative information only. This page is not connected to a patient record and does not provide medical advice.
        </p>
      </div>
    </main>
  );
}