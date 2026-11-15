"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function PatientProfilePage() {
  const [saveAttempted, setSaveAttempted] = useState(false);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveAttempted(true);
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="font-bold text-primary">
          ← MediSaathi dashboard
        </Link>
        <form action="/api/auth/logout" method="post" className="mt-4">
          <button
            type="submit"
            className="rounded-full border border-border px-4 py-2 text-sm font-medium text-muted hover:border-primary hover:text-primary"
          >
            Sign out
          </button>
        </form>

        <section className="mt-6 rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-medium text-primary">PATIENT PROFILE</p>
          <h1 className="mt-2 text-2xl font-bold">My details</h1>
          <p className="mt-2 text-sm text-muted">
            Apni basic details yahan enter karein.
          </p>

          <p className="mt-4 rounded-xl bg-soft p-4 text-sm text-primary">
            Profile storage abhi connected nahi hai. Is form mein enter ki gayi
            details save nahi hongi.
          </p>

          <form onSubmit={handleSave} className="mt-8 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Full name
              <input
                name="fullName"
                type="text"
                placeholder="Your full name"
                className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                required
              />
            </label>

            <label className="text-sm font-medium">
              Date of birth
              <input
                name="dateOfBirth"
                type="date"
                className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>

            <label className="text-sm font-medium">
              Gender
              <select
                name="gender"
                defaultValue=""
                className="mt-2 w-full rounded-xl border border-border bg-white px-4 py-3 font-normal outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="" disabled>Select</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </label>

            <label className="text-sm font-medium">
              Blood group
              <select
                name="bloodGroup"
                defaultValue=""
                className="mt-2 w-full rounded-xl border border-border bg-white px-4 py-3 font-normal outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="" disabled>Select if known</option>
                <option>A+</option>
                <option>A-</option>
                <option>B+</option>
                <option>B-</option>
                <option>AB+</option>
                <option>AB-</option>
                <option>O+</option>
                <option>O-</option>
                <option>Unknown</option>
              </select>
            </label>

            <label className="text-sm font-medium">
              Mobile number
              <input
                name="phone"
                type="tel"
                inputMode="numeric"
                placeholder="10-digit mobile number"
                className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>

            <label className="text-sm font-medium">
              Emergency contact
              <input
                name="emergencyContact"
                type="tel"
                inputMode="numeric"
                placeholder="Emergency contact number"
                className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>

            <label className="text-sm font-medium sm:col-span-2">
              Allergies (optional)
              <textarea
                name="allergies"
                rows={3}
                placeholder="List any known allergies"
                className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-primary px-5 py-3 font-semibold text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Save profile
              </button>
              {saveAttempted && (
                <p role="status" className="mt-3 rounded-lg bg-soft p-3 text-sm text-primary">
                  Aapki details save nahi hui hain. Profile storage abhi
                  connected nahi hai.
                </p>
              )}
            </div>
          </form>
        </section>

      </div>
    </main>
  );
}