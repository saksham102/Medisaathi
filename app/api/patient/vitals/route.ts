import { cookies } from "next/headers";
import { getLocalPatientId, SESSION_COOKIE } from "@/lib/local-auth";
import { getVitals, addVital, type VitalType } from "@/lib/medisaathi-store";

async function getAuthPatientId() {
  const cookieStore = await cookies();
  return getLocalPatientId(cookieStore.get(SESSION_COOKIE)?.value);
}

type VitalValidation =
  | { ok: true; status: "Normal" | "Elevated" | "Attention" }
  | { ok: false; error: string };

function validateVital(type: VitalType, value: string): VitalValidation {
  const trimmed = value.trim();

  if (type === "bp") {
    const match = trimmed.match(/^(\d{2,3})\/(\d{2,3})$/);
    if (!match) {
      return { ok: false, error: "Blood pressure must follow format Systolic/Diastolic (e.g. 120/80 mmHg)." };
    }
    const sys = parseInt(match[1], 10);
    const dia = parseInt(match[2], 10);

    if (sys < 60 || sys > 260) {
      return { ok: false, error: "Systolic pressure must be between 60 and 260 mmHg." };
    }
    if (dia < 40 || dia > 150) {
      return { ok: false, error: "Diastolic pressure must be between 40 and 150 mmHg." };
    }
    if (sys <= dia) {
      return { ok: false, error: "Systolic pressure must be strictly greater than diastolic pressure." };
    }

    if (sys >= 140 || dia >= 90) return { ok: true, status: "Attention" };
    if (sys >= 120 || dia >= 80) return { ok: true, status: "Elevated" };
    return { ok: true, status: "Normal" };
  }

  if (type === "sugar") {
    const num = parseFloat(trimmed);
    if (isNaN(num) || num < 30 || num > 600) {
      return { ok: false, error: "Blood sugar must be a valid reading between 30 and 600 mg/dL." };
    }
    if (num >= 200 || num < 70) return { ok: true, status: "Attention" };
    if (num >= 140) return { ok: true, status: "Elevated" };
    return { ok: true, status: "Normal" };
  }

  if (type === "heart_rate") {
    const hr = parseInt(trimmed, 10);
    if (isNaN(hr) || hr < 35 || hr > 240) {
      return { ok: false, error: "Heart rate must be an integer between 35 and 240 bpm." };
    }
    if (hr > 110 || hr < 50) return { ok: true, status: "Attention" };
    if (hr > 100) return { ok: true, status: "Elevated" };
    return { ok: true, status: "Normal" };
  }

  if (type === "spo2") {
    const spo2 = parseInt(trimmed, 10);
    if (isNaN(spo2) || spo2 < 50 || spo2 > 100) {
      return { ok: false, error: "SpO2 (Oxygen) saturation must be between 50% and 100%." };
    }
    if (spo2 < 93) return { ok: true, status: "Attention" };
    if (spo2 < 95) return { ok: true, status: "Elevated" };
    return { ok: true, status: "Normal" };
  }

  if (type === "temp") {
    const temp = parseFloat(trimmed);
    if (isNaN(temp) || temp < 93.0 || temp > 108.0) {
      return { ok: false, error: "Body temperature must be between 93.0°F and 108.0°F." };
    }
    if (temp >= 101.0 || temp <= 95.0) return { ok: true, status: "Attention" };
    if (temp >= 99.5) return { ok: true, status: "Elevated" };
    return { ok: true, status: "Normal" };
  }

  if (type === "weight") {
    const wt = parseFloat(trimmed);
    if (isNaN(wt) || wt < 2.0 || wt > 350.0) {
      return { ok: false, error: "Weight must be between 2.0 kg and 350.0 kg." };
    }
    return { ok: true, status: "Normal" };
  }

  return { ok: true, status: "Normal" };
}

export async function GET() {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized access. Please authenticate." }, { status: 401 });
  }

  const vitals = getVitals(patientId);
  return Response.json({ vitals });
}

export async function POST(request: Request) {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized access. Please authenticate." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type, label, value, unit, notes } = body;

    const validTypes: VitalType[] = ["bp", "sugar", "heart_rate", "spo2", "temp", "weight"];
    if (!validTypes.includes(type as VitalType)) {
      return Response.json({ error: "Invalid clinical vital metric type specified." }, { status: 400 });
    }

    if (!value || typeof value !== "string") {
      return Response.json({ error: "A valid biometric value is required." }, { status: 400 });
    }

    const validation = validateVital(type as VitalType, value);
    if (!validation.ok) {
      return Response.json({ error: validation.error }, { status: 422 });
    }

    const cleanNotes = typeof notes === "string" ? notes.trim().slice(0, 250) : "";

    const newVital = addVital(patientId, {
      type: type as VitalType,
      label: label?.trim() || type.toUpperCase(),
      value: value.trim(),
      unit: unit?.trim() || "",
      status: validation.status,
      recordedAt: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      }).format(new Date()),
      notes: cleanNotes || undefined,
    });

    return Response.json({ vital: newVital, message: "Clinical biometric recorded successfully." }, { status: 201 });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}
