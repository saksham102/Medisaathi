import { cookies } from "next/headers";
import { getLocalPatientId, SESSION_COOKIE } from "@/lib/local-auth";
import { getMedicines, addMedicine, toggleMedicineTaken } from "@/lib/medisaathi-store";

async function getAuthPatientId() {
  const cookieStore = await cookies();
  return getLocalPatientId(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function GET() {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized access. Please authenticate." }, { status: 401 });
  }

  const medicines = getMedicines(patientId);
  return Response.json({ medicines });
}

export async function POST(request: Request) {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized access. Please authenticate." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, dose, timing, timeOfDay, instruction } = body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return Response.json({ error: "Medication name must be at least 2 characters long." }, { status: 400 });
    }
    if (name.trim().length > 80) {
      return Response.json({ error: "Medication name cannot exceed 80 characters." }, { status: 400 });
    }

    if (!dose || typeof dose !== "string" || dose.trim().length < 1) {
      return Response.json({ error: "Dosage instruction is required (e.g. 500 mg, 1 tablet)." }, { status: 400 });
    }
    if (dose.trim().length > 60) {
      return Response.json({ error: "Dosage cannot exceed 60 characters." }, { status: 400 });
    }

    const validTimeSlots = ["Morning", "Afternoon", "Evening", "Night"];
    const slot = validTimeSlots.includes(timeOfDay) ? timeOfDay : "Morning";

    const validInstructions = ["Before meal", "After meal", "Empty stomach", "With food"];
    const mealTiming = validInstructions.includes(instruction) ? instruction : "After meal";

    const newMed = addMedicine(patientId, {
      name: name.trim(),
      dose: dose.trim(),
      timing: typeof timing === "string" ? timing.trim().slice(0, 30) : "09:00 AM",
      timeOfDay: slot as "Morning" | "Afternoon" | "Evening" | "Night",
      instruction: mealTiming as "Before meal" | "After meal" | "Empty stomach" | "With food",
    });

    return Response.json({ medicine: newMed, message: "Medication prescription added successfully." }, { status: 201 });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized access. Please authenticate." }, { status: 401 });
  }

  try {
    const { id } = await request.json();
    if (!id || typeof id !== "string") {
      return Response.json({ error: "Medication identifier is required." }, { status: 400 });
    }

    const updated = toggleMedicineTaken(patientId, id);
    if (!updated) {
      return Response.json({ error: "Medication record not found." }, { status: 404 });
    }

    return Response.json({ medicine: updated });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}
