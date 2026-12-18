"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import AiSaathi from "@/app/components/AiSaathi";
import PatientDoctorAccess from "@/app/components/PatientDoctorAccess";
import type { PatientProfile } from "@/lib/patient-profile-types";

type PatientProfileForm = {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  phone: string;
  emergencyContact: string;
  allergies: string;
};

const emptyProfile: PatientProfileForm = {
  fullName: "",
  dateOfBirth: "",
  gender: "",
  bloodGroup: "",
  phone: "",
  emergencyContact: "",
  allergies: "",
};

async function getErrorMessage(response: Response, fallback: string) {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function toFormValues(profile: PatientProfile | null): PatientProfileForm {
  if (!profile) return emptyProfile;
  return {
    fullName: profile.fullName || "",
    dateOfBirth: profile.dateOfBirth ?? "",
    gender: profile.gender ?? "",
    bloodGroup: profile.bloodGroup ?? "",
    phone: profile.phone ?? "",
    emergencyContact: profile.emergencyContact ?? "",
    allergies: profile.allergies ?? "",
  };
}

export default function PatientProfilePage() {
  const [profile, setProfile] = useState<PatientProfileForm>(emptyProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const todayStr = new Date().toISOString().slice(0, 10);
  const minAllowedDate = "1905-01-01";

  // Field validation checks
  const isPhoneValid = !profile.phone || /^[6-9]\d{9}$/.test(profile.phone);
  const isEmergencyValid =
    !profile.emergencyContact || /^[6-9]\d{9}$/.test(profile.emergencyContact);
  const isContactDuplicate =
    profile.phone &&
    profile.emergencyContact &&
    profile.phone === profile.emergencyContact;

  const isFormValid =
    profile.fullName.trim().length >= 2 &&
    isPhoneValid &&
    isEmergencyValid &&
    !isContactDuplicate;

  const completedFields = [
    profile.fullName,
    profile.dateOfBirth,
    profile.gender,
    profile.bloodGroup,
    profile.phone,
    profile.emergencyContact,
  ].filter(Boolean).length;
  const completionPercent = Math.round((completedFields / 6) * 100);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/patient/profile", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            await getErrorMessage(response, "Unable to load patient profile data."),
          );
        }

        const body: { profile: PatientProfile | null } = await response.json();

        if (active) {
          setProfile(toFormValues(body.profile));
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to retrieve clinical profile record.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, []);

  function updateField(
    field: keyof PatientProfileForm,
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const value =
      field === "phone" || field === "emergencyContact"
        ? event.target.value.replace(/\D/g, "").slice(0, 10)
        : event.target.value;

    setError("");
    setStatus("");
    setProfile((currentProfile) => ({
      ...currentProfile,
      [field]: value,
    }));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("");

    if (!isFormValid) {
      if (isContactDuplicate) {
        setError("Emergency contact number cannot be identical to the primary mobile number.");
        return;
      }
      setError("Please rectify all flagged validation restrictions before saving.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/patient/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Failed to update profile."),
        );
      }

      setStatus("Profile saved successfully.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "An unexpected error occurred while saving profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-bold text-[#B4232F] hover:text-[#941B25] transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to dashboard</span>
          </Link>

          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-slate-300 hover:text-slate-900 shadow-xs transition"
            >
              Sign Out
            </button>
          </form>
        </div>

        <p
          role="note"
          className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
        >
          <strong>Local testing only.</strong> Patient identity is not verified. Use fake
          information and do not enter real patient details.
        </p>

        {/* Profile Card Header */}
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B4232F] text-white shadow-md">
                <User className="h-8 w-8" />
              </div>
              <div>
                <h1 className="mt-1 text-2xl font-black text-slate-900">
                  {profile.fullName || "Your health profile"}
                </h1>
                <p className="text-xs text-slate-500">
                  Keep your health and emergency details up to date.
                </p>
              </div>
            </div>

            {/* Profile Completion Gauge */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs sm:w-48">
              <div className="flex items-center justify-between font-bold text-slate-700">
                <span>Record Completion</span>
                <span className="text-[#B4232F]">{completionPercent}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Form Formulations */}
          <form onSubmit={handleSave} className="mt-8 space-y-8">
            {/* Section 1: Demographics */}
            <div className="border-t border-slate-100 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#B4232F]">
                1. Legal Demographics & Identification
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Primary identifying information corresponding to official government ID.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Full Legal Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="fullName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={profile.fullName}
                    onChange={(e) => updateField("fullName", e)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-[#B4232F] focus:bg-white focus:ring-2 focus:ring-[#B4232F]/15 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Date of Birth
                  </label>
                  <input
                    name="dateOfBirth"
                    type="date"
                    max={todayStr}
                    min={minAllowedDate}
                    value={profile.dateOfBirth}
                    onChange={(e) => updateField("dateOfBirth", e)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-[#B4232F] focus:bg-white focus:ring-2 focus:ring-[#B4232F]/15 transition"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Must be a past date (1905 to present).
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Gender Identity
                  </label>
                  <select
                    name="gender"
                    value={profile.gender}
                    onChange={(e) => updateField("gender", e)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-[#B4232F] focus:bg-white focus:ring-2 focus:ring-[#B4232F]/15 transition"
                  >
                    <option value="">Select Gender Designation</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Clinical Emergency Attributes */}
            <div className="border-t border-slate-100 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#B4232F]">
                2. Clinical & Emergency Attributes
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Add the details you want shown in your emergency information.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    ABO Blood Group
                  </label>
                  <select
                    name="bloodGroup"
                    value={profile.bloodGroup}
                    onChange={(e) => updateField("bloodGroup", e)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-[#B4232F] focus:bg-white focus:ring-2 focus:ring-[#B4232F]/15 transition"
                  >
                    <option value="">Select Blood Group if known</option>
                    <option value="A+">A Positive (A+)</option>
                    <option value="A-">A Negative (A-)</option>
                    <option value="B+">B Positive (B+)</option>
                    <option value="B-">B Negative (B-)</option>
                    <option value="AB+">AB Positive (AB+)</option>
                    <option value="AB-">AB Negative (AB-)</option>
                    <option value="O+">O Positive (O+)</option>
                    <option value="O-">O Negative (O-)</option>
                    <option value="Unknown">Unknown / Pending Test</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Known Clinical Allergies & Drug Contraindications
                  </label>
                  <textarea
                    name="allergies"
                    rows={3}
                    maxLength={1000}
                    value={profile.allergies}
                    onChange={(e) => updateField("allergies", e)}
                    placeholder="List all adverse drug reactions (e.g. Penicillin, Sulfa drugs) and dietary or environmental allergies"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm font-medium text-slate-900 outline-none focus:border-[#B4232F] focus:bg-white focus:ring-2 focus:ring-[#B4232F]/15 transition"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Contact & Emergency Escalation */}
            <div className="border-t border-slate-100 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#B4232F]">
                3. Primary & Emergency Contact Coordination
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Add contact details for appointment updates and emergency information.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Primary Mobile Number
                  </label>
                  <div className="flex rounded-xl border border-slate-200 bg-slate-50/50 focus-within:border-[#B4232F] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B4232F]/15 transition">
                    <span className="border-r border-slate-200 px-3.5 py-3 text-xs font-bold text-slate-500 bg-slate-100/60 rounded-l-xl">
                      +91
                    </span>
                    <input
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={profile.phone}
                      onChange={(e) => updateField("phone", e)}
                      placeholder="10-digit primary mobile"
                      className="min-w-0 flex-1 rounded-r-xl px-3.5 py-3 text-sm font-medium outline-none"
                    />
                  </div>
                  {profile.phone.length > 0 && !isPhoneValid && (
                    <p className="mt-1 text-xs text-rose-600">
                      Must be 10 digits starting with 6, 7, 8, or 9 ({profile.phone.length}/10 digits).
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Emergency Contact Number
                  </label>
                  <div className="flex rounded-xl border border-slate-200 bg-slate-50/50 focus-within:border-[#B4232F] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B4232F]/15 transition">
                    <span className="border-r border-slate-200 px-3.5 py-3 text-xs font-bold text-slate-500 bg-slate-100/60 rounded-l-xl">
                      +91
                    </span>
                    <input
                      name="emergencyContact"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={profile.emergencyContact}
                      onChange={(e) => updateField("emergencyContact", e)}
                      placeholder="10-digit emergency contact"
                      className="min-w-0 flex-1 rounded-r-xl px-3.5 py-3 text-sm font-medium outline-none"
                    />
                  </div>
                  {profile.emergencyContact.length > 0 && !isEmergencyValid && (
                    <p className="mt-1 text-xs text-rose-600">
                      Must be 10 digits starting with 6, 7, 8, or 9.
                    </p>
                  )}
                  {isContactDuplicate && (
                    <p className="mt-1 text-xs font-bold text-rose-600">
                      Emergency contact cannot be identical to your primary mobile number.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Error & Status Banners */}
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {status && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{status}</span>
              </div>
            )}

            {/* Actions */}
            <div className="border-t border-slate-100 pt-6 flex items-center justify-between">
              <Link
                href="/"
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Discard Unsaved Changes
              </Link>
              <button
                type="submit"
                disabled={isLoading || isSaving || !isFormValid}
                className="rounded-xl bg-[#B4232F] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] disabled:cursor-not-allowed disabled:opacity-50 transition"
              >
                {isLoading
                  ? "Loading profile..."
                  : isSaving
                    ? "Saving profile..."
                    : "Save profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <PatientDoctorAccess />
      <AiSaathi />
    </main>
  );
}
