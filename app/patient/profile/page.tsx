"use client";

import { useState, type FormEvent } from "react";

export default function PatientProfilePage() {
  const [saved, setSaved] = useState(false);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-3xl">
        <a href="#" className="font-bold text-teal-700">
          ← MediSaathi dashboard
        </a>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-medium text-teal-700">PATIENT PROFILE</p>
          <h1 className="mt-2 text-2xl font-bold">My details</h1>
          <p className="mt-2 text-sm text-slate-600">
            Apni basic details update karein. Yeh abhi demo form hai; data save
            nahi hota.
          </p>

          <form onSubmit={handleSave} className="mt-8 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Full name
              <input
                name="fullName"
                type="text"
                placeholder="Demo Patient"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-teal-600"
                required
              />
            </label>

            <label className="text-sm font-medium">
              Date of birth
              <input
                name="dateOfBirth"
                type="date"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-teal-600"
              />
            </label>

            <label className="text-sm font-medium">
              Gender
              <select
                name="gender"
                defaultValue=""
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-normal outline-none focus:border-teal-600"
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
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-normal outline-none focus:border-teal-600"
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
                placeholder="Demo number"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-teal-600"
              />
            </label>

            <label className="text-sm font-medium">
              Emergency contact
              <input
                name="emergencyContact"
                type="tel"
                inputMode="numeric"
                placeholder="Demo contact number"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-teal-600"
              />
            </label>

            <label className="text-sm font-medium sm:col-span-2">
              Allergies (optional)
              <textarea
                name="allergies"
                rows={3}
                placeholder="Add demo information only"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-teal-600"
              />
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800"
              >
                Save demo profile
              </button>
              {saved && (
                <p role="status" className="mt-3 text-sm text-emerald-700">
                  Form submit hua. Demo mein details permanently save nahi hoti.
                </p>
              )}
            </div>
          </form>
        </section>

        <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          Prototype only: real personal ya medical information enter na karein.
        </p>
      </div>
    </main>
  );
}