import { cookies } from "next/headers";

import { DatabaseConfigurationError } from "@/lib/database";
import {
  getLocalPatientId,
  SESSION_COOKIE,
} from "@/lib/local-auth";
import {
  bloodGroups,
  patientGenders,
  type BloodGroup,
  type PatientGender,
  type PatientProfile,
} from "@/lib/patient-profile-types";
import {
  getPatientProfile,
  savePatientProfile,
} from "@/lib/patient-profile-storage";

const profileFields = [
  "fullName",
  "dateOfBirth",
  "gender",
  "bloodGroup",
  "phone",
  "emergencyContact",
  "allergies",
] as const;

type ValidationResult =
  | { ok: true; profile: PatientProfile }
  | { ok: false; error: string };

type OptionalStringResult =
  | { ok: true; value: string | null }
  | { ok: false; error: string };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPatientGender(value: string): value is PatientGender {
  return patientGenders.some((gender) => gender === value);
}

function isBloodGroup(value: string): value is BloodGroup {
  return bloodGroups.some((bloodGroup) => bloodGroup === value);
}

function parseOptionalString(
  value: unknown,
  fieldName: string,
  maxLength: number,
): OptionalStringResult {
  if (value === null || value === undefined || value === "") {
    return { ok: true, value: null };
  }

  if (typeof value !== "string") {
    return { ok: false, error: `${fieldName} must be text.` };
  }

  const trimmedValue = value.trim();

  if (trimmedValue.length > maxLength) {
    return {
      ok: false,
      error: `${fieldName} must be ${maxLength} characters or fewer.`,
    };
  }

  return { ok: true, value: trimmedValue || null };
}

function isValidDateOfBirth(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  const minAllowedDate = "1905-01-01";
  const today = new Date().toISOString().slice(0, 10);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    value <= today &&
    value >= minAllowedDate
  );
}

function parsePatientProfile(value: unknown): ValidationResult {
  if (!isObject(value)) {
    return { ok: false, error: "Profile details must be submitted as a structured JSON object." };
  }

  if (Object.keys(value).some((key) => !profileFields.some((field) => field === key))) {
    return { ok: false, error: "The request contains an unrecognized clinical profile field." };
  }

  const fullName = parseOptionalString(value.fullName, "Full legal name", 120);
  if (!fullName.ok) {
    return fullName;
  }
  if (!fullName.value || fullName.value.length < 2) {
    return { ok: false, error: "A valid legal name is required (minimum 2 characters)." };
  }

  const dateOfBirth = parseOptionalString(value.dateOfBirth, "Date of birth", 10);
  if (!dateOfBirth.ok) {
    return dateOfBirth;
  }
  if (dateOfBirth.value && !isValidDateOfBirth(dateOfBirth.value)) {
    return { ok: false, error: "Enter a valid date of birth (cannot be in the future or prior to 1905)." };
  }

  const phone = parseOptionalString(value.phone, "Primary phone number", 10);
  if (!phone.ok) {
    return phone;
  }
  if (phone.value && !/^[6-9]\d{9}$/.test(phone.value)) {
    return { ok: false, error: "Primary mobile number must be a valid 10-digit Indian number starting with 6, 7, 8, or 9." };
  }

  const emergencyContact = parseOptionalString(
    value.emergencyContact,
    "Emergency contact number",
    10,
  );
  if (!emergencyContact.ok) {
    return emergencyContact;
  }
  if (emergencyContact.value && !/^[6-9]\d{9}$/.test(emergencyContact.value)) {
    return { ok: false, error: "Emergency contact number must be a valid 10-digit Indian number starting with 6, 7, 8, or 9." };
  }

  if (phone.value && emergencyContact.value && phone.value === emergencyContact.value) {
    return { ok: false, error: "Emergency contact number cannot be identical to the patient's primary mobile number." };
  }

  const allergies = parseOptionalString(value.allergies, "Known allergies and clinical contraindications", 1000);
  if (!allergies.ok) {
    return allergies;
  }

  const genderValue = value.gender;
  if (
    genderValue !== null &&
    genderValue !== undefined &&
    genderValue !== "" &&
    (typeof genderValue !== "string" || !isPatientGender(genderValue))
  ) {
    return { ok: false, error: "Select a recognized gender designation." };
  }

  const bloodGroupValue = value.bloodGroup;
  if (
    bloodGroupValue !== null &&
    bloodGroupValue !== undefined &&
    bloodGroupValue !== "" &&
    (typeof bloodGroupValue !== "string" || !isBloodGroup(bloodGroupValue))
  ) {
    return { ok: false, error: "Select a clinically recognized blood group category." };
  }

  return {
    ok: true,
    profile: {
      fullName: fullName.value,
      dateOfBirth: dateOfBirth.value,
      gender:
        typeof genderValue === "string" && isPatientGender(genderValue)
          ? genderValue
          : null,
      bloodGroup:
        typeof bloodGroupValue === "string" && isBloodGroup(bloodGroupValue)
          ? bloodGroupValue
          : null,
      phone: phone.value,
      emergencyContact: emergencyContact.value,
      allergies: allergies.value,
    },
  };
}

async function getAuthenticatedPatientId() {
  const cookieStore = await cookies();

  return getLocalPatientId(cookieStore.get(SESSION_COOKIE)?.value);
}

function storageUnavailable(error: unknown) {
  console.error("Patient profile storage request failed.", error);

  const message =
    error instanceof DatabaseConfigurationError
      ? "Local database configurations are missing. Please verify .env.local configuration."
      : "Clinical record storage is temporarily unavailable. Local fallback storage engaged.";

  return Response.json({ error: message }, { status: 503 });
}

export async function GET() {
  const patientId = await getAuthenticatedPatientId();

  if (!patientId) {
    return Response.json({ error: "Authentication required to access clinical profile." }, { status: 401 });
  }

  try {
    const profile = await getPatientProfile(patientId);

    return Response.json(
      { profile },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return storageUnavailable(error);
  }
}

export async function PUT(request: Request) {
  const patientId = await getAuthenticatedPatientId();

  if (!patientId) {
    return Response.json({ error: "Authentication required to update clinical profile." }, { status: 401 });
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "Payload must be submitted with application/json header." }, { status: 415 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ error: "Malformed JSON payload provided." }, { status: 400 });
    }

    throw error;
  }

  const result = parsePatientProfile(body);

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 422 });
  }

  try {
    await savePatientProfile(patientId, result.profile);

    return Response.json(
      { profile: result.profile, message: "Clinical patient profile successfully updated and archived." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return storageUnavailable(error);
  }
}
