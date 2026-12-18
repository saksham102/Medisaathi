import { cookies } from "next/headers";
import { getLocalPatientId, SESSION_COOKIE } from "@/lib/local-auth";
import { getAppointments, addAppointment } from "@/lib/medisaathi-store";

async function getAuthPatientId() {
  const cookieStore = await cookies();
  return getLocalPatientId(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function GET() {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized access. Please authenticate." }, { status: 401 });
  }

  const appointments = getAppointments(patientId);
  return Response.json({ appointments });
}

export async function POST(request: Request) {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized access. Please authenticate." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { doctorName, specialty, hospital, date, time, mode, notes } = body;

    if (!doctorName || typeof doctorName !== "string" || doctorName.trim().length < 2) {
      return Response.json({ error: "A valid practitioner name is required." }, { status: 400 });
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return Response.json({ error: "Appointment date must be a valid date in YYYY-MM-DD format." }, { status: 400 });
    }

    const apptDate = new Date(`${date}T00:00:00.000Z`);
    if (isNaN(apptDate.getTime())) {
      return Response.json({ error: "Invalid appointment date." }, { status: 400 });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (apptDate < today) {
      return Response.json({ error: "Appointments cannot be scheduled for past dates." }, { status: 422 });
    }

    const maxFuture = new Date(today);
    maxFuture.setDate(maxFuture.getDate() + 90);
    if (apptDate > maxFuture) {
      return Response.json({ error: "Appointments can only be scheduled up to 90 days in advance." }, { status: 422 });
    }

    const validModes = ["In-Person", "Video Call"];
    const consultationMode = validModes.includes(mode) ? mode : "Video Call";

    const cleanNotes = typeof notes === "string" ? notes.trim().slice(0, 300) : "";

    const newApt = addAppointment(patientId, {
      doctorName: doctorName.trim().slice(0, 100),
      specialty: typeof specialty === "string" ? specialty.trim().slice(0, 100) : "General Medicine",
      hospital: typeof hospital === "string" ? hospital.trim().slice(0, 120) : "MediSaathi Clinical Network",
      date,
      time: typeof time === "string" ? time.trim().slice(0, 20) : "10:00 AM",
      mode: consultationMode as "In-Person" | "Video Call",
      status: "Upcoming",
      notes: cleanNotes || undefined,
    });

    return Response.json({ appointment: newApt, message: "Consultation appointment confirmed successfully." }, { status: 201 });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}
