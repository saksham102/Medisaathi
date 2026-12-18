import "server-only";
import fs from "fs";
import path from "path";
import type { ReportCategory, ReportMimeType } from "@/lib/report-types";

export type { ReportCategory, ReportMimeType } from "@/lib/report-types";

export type VitalType = "bp" | "sugar" | "heart_rate" | "spo2" | "temp" | "weight";

export type VitalRecord = {
  id: string;
  patientId: string;
  type: VitalType;
  label: string;
  value: string;
  unit: string;
  status: "Normal" | "Elevated" | "Attention";
  recordedAt: string;
  notes?: string;
};

export type MedicineRecord = {
  id: string;
  patientId: string;
  name: string;
  dose: string;
  timing: string;
  timeOfDay: "Morning" | "Afternoon" | "Evening" | "Night";
  instruction: "Before meal" | "After meal" | "Empty stomach" | "With food";
  taken: boolean;
  takenToday?: boolean;
};

export type ReportRecord = {
  id: string;
  patientId: string;
  title: string;
  category: ReportCategory;
  date: string;
  labName: string;
  doctorName?: string;
  summary: string;
  fileType: string;
  fileMimeType?: ReportMimeType;
  fileName?: string;
  fileSizeBytes?: number;
  status: "Reviewed" | "Pending" | "Attention";
};

export type AppointmentRecord = {
  id: string;
  patientId: string;
  doctorName: string;
  specialty: string;
  hospital: string;
  date: string;
  time: string;
  mode: "In-Person" | "Video Call";
  status: "Upcoming" | "Completed" | "Cancelled";
  notes?: string;
};

const DATA_DIR = path.join(process.cwd(), ".data");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filename: string, defaultValue: T): T {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2), "utf8");
    return defaultValue;
  }
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

function writeJsonFile<T>(filename: string, data: T) {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

// Initial seed data for a rich out-of-the-box experience
const defaultVitals: VitalRecord[] = [
  {
    id: "v-1",
    patientId: "local-patient",
    type: "bp",
    label: "Blood Pressure",
    value: "120/80",
    unit: "mmHg",
    status: "Normal",
    recordedAt: "Today, 08:30 AM",
    notes: "Resting reading after morning walk",
  },
  {
    id: "v-2",
    patientId: "local-patient",
    type: "sugar",
    label: "Blood Sugar (Fasting)",
    value: "98",
    unit: "mg/dL",
    status: "Normal",
    recordedAt: "Today, 07:45 AM",
    notes: "Fasting sample (10 hours)",
  },
  {
    id: "v-3",
    patientId: "local-patient",
    type: "heart_rate",
    label: "Heart Rate",
    value: "72",
    unit: "bpm",
    status: "Normal",
    recordedAt: "Today, 08:30 AM",
  },
  {
    id: "v-4",
    patientId: "local-patient",
    type: "spo2",
    label: "SpO2 (Oxygen Level)",
    value: "99",
    unit: "%",
    status: "Normal",
    recordedAt: "Today, 08:30 AM",
  },
  {
    id: "v-5",
    patientId: "local-patient",
    type: "weight",
    label: "Weight",
    value: "68.5",
    unit: "kg",
    status: "Normal",
    recordedAt: "Yesterday",
  },
];

const defaultMedicines: MedicineRecord[] = [
  {
    id: "med-1",
    patientId: "local-patient",
    name: "Vitamin D3 (Cholecalciferol)",
    dose: "60,000 IU - 1 Capsule",
    timing: "Morning - 09:00 AM",
    timeOfDay: "Morning",
    instruction: "After meal",
    taken: true,
    takenToday: true,
  },
  {
    id: "med-2",
    patientId: "local-patient",
    name: "Metformin HCl",
    dose: "500 mg - 1 Tablet",
    timing: "Night - 08:30 PM",
    timeOfDay: "Night",
    instruction: "After meal",
    taken: false,
    takenToday: false,
  },
  {
    id: "med-3",
    patientId: "local-patient",
    name: "Telmisartan",
    dose: "40 mg - 1 Tablet",
    timing: "Morning - 08:00 AM",
    timeOfDay: "Morning",
    instruction: "Before meal",
    taken: true,
    takenToday: true,
  },
  {
    id: "med-4",
    patientId: "local-patient",
    name: "Calcium + Zinc Supplement",
    dose: "500 mg - 1 Tablet",
    timing: "Afternoon - 02:00 PM",
    timeOfDay: "Afternoon",
    instruction: "After meal",
    taken: false,
    takenToday: false,
  },
];

const defaultReports: ReportRecord[] = [
  {
    id: "rep-1",
    patientId: "local-patient",
    title: "Example CBC and lipid profile",
    category: "Blood Test",
    date: "12 Nov 2026",
    labName: "Example lab",
    summary: "Example data only - not a real result.",
    fileType: "Example",
    status: "Pending",
  },
  {
    id: "rep-2",
    patientId: "local-patient",
    title: "Example HbA1c and glucose report",
    category: "Blood Test",
    date: "04 Nov 2026",
    labName: "Example lab",
    summary: "Example data only - not a real result.",
    fileType: "Example",
    status: "Pending",
  },
  {
    id: "rep-3",
    patientId: "local-patient",
    title: "Example 12-lead ECG",
    category: "Cardiac",
    date: "18 Oct 2026",
    labName: "Example lab",
    summary: "Example data only - not a real result.",
    fileType: "Example",
    status: "Pending",
  },
];

const defaultAppointments: AppointmentRecord[] = [
  {
    id: "apt-1",
    patientId: "local-patient",
    doctorName: "Example cardiology provider",
    specialty: "Cardiology",
    hospital: "Example clinic",
    date: "20 Nov 2026",
    time: "10:30 AM",
    mode: "In-Person",
    status: "Upcoming",
    notes: "Example appointment only - not a real booking.",
  },
  {
    id: "apt-2",
    patientId: "local-patient",
    doctorName: "Example diabetes specialist",
    specialty: "Diabetes care",
    hospital: "Example clinic",
    date: "28 Nov 2026",
    time: "04:00 PM",
    mode: "Video Call",
    status: "Upcoming",
    notes: "Example appointment only - not a real booking.",
  },
];

// Vitals operations
export function getVitals(patientId: string): VitalRecord[] {
  const records = readJsonFile<VitalRecord[]>("vitals.json", defaultVitals);
  return records.filter((r) => r.patientId === patientId);
}

export function addVital(patientId: string, vital: Omit<VitalRecord, "id" | "patientId">): VitalRecord {
  const records = readJsonFile<VitalRecord[]>("vitals.json", defaultVitals);
  const newRecord: VitalRecord = {
    ...vital,
    id: `v-${Date.now()}`,
    patientId,
  };
  // Add to front
  records.unshift(newRecord);
  writeJsonFile("vitals.json", records);
  return newRecord;
}

// Medicines operations
export function getMedicines(patientId: string): MedicineRecord[] {
  const records = readJsonFile<MedicineRecord[]>("medicines.json", defaultMedicines);
  return records.filter((r) => r.patientId === patientId);
}

export function addMedicine(patientId: string, medicine: Omit<MedicineRecord, "id" | "patientId" | "taken">): MedicineRecord {
  const records = readJsonFile<MedicineRecord[]>("medicines.json", defaultMedicines);
  const newRecord: MedicineRecord = {
    ...medicine,
    id: `med-${Date.now()}`,
    patientId,
    taken: false,
    takenToday: false,
  };
  records.push(newRecord);
  writeJsonFile("medicines.json", records);
  return newRecord;
}

export function toggleMedicineTaken(patientId: string, medicineId: string): MedicineRecord | null {
  const records = readJsonFile<MedicineRecord[]>("medicines.json", defaultMedicines);
  const target = records.find((m) => m.id === medicineId && m.patientId === patientId);
  if (!target) return null;
  target.taken = !target.taken;
  target.takenToday = target.taken;
  writeJsonFile("medicines.json", records);
  return target;
}

// Reports operations
export function getReports(patientId: string): ReportRecord[] {
  const records = readJsonFile<ReportRecord[]>("reports.json", defaultReports);
  return records.filter((r) => r.patientId === patientId);
}

export function getReportById(
  patientId: string,
  reportId: string,
): ReportRecord | null {
  return getReports(patientId).find((report) => report.id === reportId) ?? null;
}

export function addReport(
  patientId: string,
  report: Omit<ReportRecord, "patientId">,
): ReportRecord {
  const records = readJsonFile<ReportRecord[]>("reports.json", defaultReports);
  const newRecord: ReportRecord = {
    ...report,
    patientId,
  };
  records.unshift(newRecord);
  writeJsonFile("reports.json", records);
  return newRecord;
}

// Appointments operations
export function getAppointments(patientId: string): AppointmentRecord[] {
  const records = readJsonFile<AppointmentRecord[]>("appointments.json", defaultAppointments);
  return records.filter((r) => r.patientId === patientId);
}

export function addAppointment(patientId: string, apt: Omit<AppointmentRecord, "id" | "patientId">): AppointmentRecord {
  const records = readJsonFile<AppointmentRecord[]>("appointments.json", defaultAppointments);
  const newRecord: AppointmentRecord = {
    ...apt,
    id: `apt-${Date.now()}`,
    patientId,
  };
  records.unshift(newRecord);
  writeJsonFile("appointments.json", records);
  return newRecord;
}
