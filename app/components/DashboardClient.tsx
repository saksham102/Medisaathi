"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Heart,
  Activity,
  Pill,
  FileText,
  Calendar,
  AlertTriangle,
  Phone,
  Shield,
  CheckCircle2,
  Clock,
  Plus,
  X,
  User,
  Stethoscope,
  Globe,
  Share2,
  Printer,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  FileUp,
} from "lucide-react";

import AiSaathi from "@/app/components/AiSaathi";
import type { PatientProfile } from "@/lib/patient-profile-types";
import type {
  VitalRecord,
  MedicineRecord,
  ReportRecord,
  AppointmentRecord,
  VitalType,
} from "@/lib/medisaathi-store";
import {
  MAX_REPORT_FILE_SIZE_BYTES,
  REPORT_CATEGORIES,
  REPORT_FILE_ACCEPT,
  REPORT_FILE_TYPES,
  type ReportCategory,
} from "@/lib/report-types";

type Props = {
  initialProfile: PatientProfile | null;
  initialVitals: VitalRecord[];
  initialMedicines: MedicineRecord[];
  initialReports: ReportRecord[];
  initialAppointments: AppointmentRecord[];
};

type Language = "en" | "hi" | "hinglish";

const translations = {
  en: {
    appName: "MediSaathi",
    tagline: "Patient health dashboard",
    overview: "Health Overview",
    vitals: "Health Readings",
    medicines: "Medicines & Reminders",
    reports: "Medical Reports",
    appointments: "Appointments",
    emergency: "Emergency contacts",
    myProfile: "My Profile",
    signOut: "Sign Out",
    welcome: "Welcome",
    vitalsSubtitle: "Add and review your daily health readings",
    medicinesSubtitle: "Track medicine details and reminders you enter",
    reportsSubtitle: "Upload and organize the medical reports you add",
    appointmentsSubtitle: "Manage appointment records and visit dates",
    logVital: "Add a health reading",
    addMedicine: "Add medicine",
    uploadReport: "Upload report",
    bookAppointment: "Add appointment",
    takenToday: "Taken",
    pendingToday: "Pending",
    adherence: "Today's medicine tracker",
    emergencyCardTitle: "Emergency details",
    callAmbulance: "Call ambulance (108)",
    callEmergency: "Call emergency services (112)",
    bloodGroup: "Blood Group",
    allergies: "Allergies",
    emergencyContact: "Emergency Contact",
    normalRange: "Within configured range",
    elevatedRange: "Outside configured range",
    attentionRange: "Check with a clinician",
  },
  hi: {
    appName: "मेडीसाथी",
    tagline: "डिजिटल स्वास्थ्य डैशबोर्ड",
    overview: "स्वास्थ्य सारांश",
    vitals: "महत्वपूर्ण स्वास्थ्य संकेत",
    medicines: "दवा अनुसूची व प्रबंधन",
    reports: "नैदानिक जांच रिपोर्ट",
    appointments: "अपॉइंटमेंट",
    emergency: "आपातकालीन संपर्क",
    myProfile: "रोगी प्रोफाइल",
    signOut: "लॉग आउट",
    welcome: "स्वागत है",
    vitalsSubtitle: "अपने दैनिक स्वास्थ्य रीडिंग जोड़ें और देखें",
    medicinesSubtitle: "दवाओं की जानकारी और रिमाइंडर ट्रैक करें",
    reportsSubtitle: "अपनी मेडिकल रिपोर्ट अपलोड और व्यवस्थित करें",
    appointmentsSubtitle: "अपॉइंटमेंट और विज़िट की तारीखें देखें",
    logVital: "स्वास्थ्य रीडिंग जोड़ें",
    addMedicine: "दवा जोड़ें",
    uploadReport: "रिपोर्ट अपलोड करें",
    bookAppointment: "अपॉइंटमेंट जोड़ें",
    takenToday: "ली गई",
    pendingToday: "बाकी",
    adherence: "आज की दवा सूची",
    emergencyCardTitle: "आपातकालीन जानकारी",
    callAmbulance: "एम्बुलेंस कॉल करें (108)",
    callEmergency: "आपातकालीन सेवा कॉल करें (112)",
    bloodGroup: "रक्त समूह (Blood Group)",
    allergies: "एलर्जी व प्रतिकूल प्रभाव",
    emergencyContact: "आपातकालीन संपर्क",
    normalRange: "निर्धारित सीमा में",
    elevatedRange: "निर्धारित सीमा से बाहर",
    attentionRange: "चिकित्सक से सलाह लें",
  },
  hinglish: {
    appName: "MediSaathi",
    tagline: "Aapka Personal Health Companion",
    overview: "Home Overview",
    vitals: "Health Readings",
    medicines: "Dawa Saathi",
    reports: "Test Reports",
    appointments: "Doctor Appointments",
    emergency: "Emergency contacts",
    myProfile: "My Profile",
    signOut: "Sign Out",
    welcome: "Namaste",
    vitalsSubtitle: "Daily BP, Sugar aur Heart Rate monitor karein",
    medicinesSubtitle: "Dawa ka timing aur reminders track karein",
    reportsSubtitle: "Apni medical reports upload aur save karein",
    appointmentsSubtitle: "Appointment aur visit ki dates manage karein",
    logVital: "Health reading add karein",
    addMedicine: "Dawa add karein",
    uploadReport: "Report upload karein",
    bookAppointment: "Appointment add karein",
    takenToday: "Dawa Le Li",
    pendingToday: "Baki Hai",
    adherence: "Aaj ki dawa list",
    emergencyCardTitle: "Emergency details",
    callAmbulance: "Ambulance 108 Call Karein",
    callEmergency: "National Emergency 112",
    bloodGroup: "Blood Group",
    allergies: "Known Allergies",
    emergencyContact: "Emergency Contact",
    normalRange: "Normal",
    elevatedRange: "Thoda Zyada",
    attentionRange: "Doctor ko Dikhayein",
  },
};

const doctorsCatalog = [
  {
    id: "doc-1",
    name: "Example cardiology provider",
    specialty: "Cardiology",
    experience: "Credentials not verified",
    rating: "No verified ratings",
    fee: "Not listed",
    timing: "Schedule not available",
    hospital: "Example hospital directory entry",
  },
  {
    id: "doc-2",
    name: "Example diabetes specialist",
    specialty: "Diabetes care",
    experience: "Credentials not verified",
    rating: "No verified ratings",
    fee: "Not listed",
    timing: "Schedule not available",
    hospital: "Example hospital directory entry",
  },
  {
    id: "doc-3",
    name: "Example respiratory specialist",
    specialty: "Respiratory care",
    experience: "Credentials not verified",
    rating: "No verified ratings",
    fee: "Not listed",
    timing: "Schedule not available",
    hospital: "Example hospital directory entry",
  },
];

export default function DashboardClient({
  initialProfile,
  initialVitals,
  initialMedicines,
  initialReports,
  initialAppointments,
}: Props) {
  const [lang, setLang] = useState<Language>("en");
  const [activeTab, setActiveTab] = useState<
    "overview" | "vitals" | "medicines" | "reports" | "appointments"
  >("overview");

  const [vitals, setVitals] = useState<VitalRecord[]>(initialVitals);
  const [medicines, setMedicines] = useState<MedicineRecord[]>(initialMedicines);
  const [reports, setReports] = useState<ReportRecord[]>(initialReports);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(
    initialAppointments,
  );

  // Modals
  const [isSosOpen, setIsSosOpen] = useState(false);
  const [isAddVitalOpen, setIsAddVitalOpen] = useState(false);
  const [isAddMedOpen, setIsAddMedOpen] = useState(false);
  const [isUploadReportOpen, setIsUploadReportOpen] = useState(false);
  const [isBookAptOpen, setIsBookAptOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(doctorsCatalog[0]);

  // Form states with validation errors
  const [vitalForm, setVitalForm] = useState({
    type: "bp" as VitalType,
    label: "Blood Pressure",
    value: "",
    unit: "mmHg",
    status: "Normal" as "Normal" | "Elevated" | "Attention",
    notes: "",
  });
  const [vitalError, setVitalError] = useState("");

  const [medForm, setMedForm] = useState({
    name: "",
    dose: "",
    timing: "09:00 AM",
    timeOfDay: "Morning" as "Morning" | "Afternoon" | "Evening" | "Night",
    instruction: "After meal" as "Before meal" | "After meal" | "Empty stomach" | "With food",
  });
  const [medError, setMedError] = useState("");

  const [reportForm, setReportForm] = useState({
    title: "",
    category: "Blood Test" as ReportCategory,
    labName: "",
    reportDate: "",
    doctorName: "",
    summary: "",
  });
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [reportError, setReportError] = useState("");
  const [isUploadingReport, setIsUploadingReport] = useState(false);

  // Date restrictions for appointments: today to today + 90 days
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const reportLatestDate = useMemo(() => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  }, []);
  const maxDateStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString().slice(0, 10);
  }, []);

  const [aptForm, setAptForm] = useState({
    date: "",
    time: "10:00 AM",
    mode: "Video Call" as "In-Person" | "Video Call",
    notes: "",
  });
  const [aptError, setAptError] = useState("");

  const t = translations[lang];

  // Adherence calculation
  const takenCount = medicines.filter((m) => m.taken).length;
  const adherencePercent =
    medicines.length > 0 ? Math.round((takenCount / medicines.length) * 100) : 100;

  // Real-time vital validation helper
  function validateVitalInput(type: VitalType, val: string): { valid: boolean; message: string; autoStatus: "Normal" | "Elevated" | "Attention" } {
    const trimmed = val.trim();
    if (!trimmed) return { valid: false, message: "Reading value cannot be empty.", autoStatus: "Normal" };

    if (type === "bp") {
      const match = trimmed.match(/^(\d{2,3})\/(\d{2,3})$/);
      if (!match) {
        return { valid: false, message: "Format must be Systolic/Diastolic (e.g. 120/80 mmHg).", autoStatus: "Normal" };
      }
      const sys = parseInt(match[1], 10);
      const dia = parseInt(match[2], 10);
      if (sys < 60 || sys > 260) {
        return { valid: false, message: "Systolic pressure must be between 60 and 260 mmHg.", autoStatus: "Normal" };
      }
      if (dia < 40 || dia > 150) {
        return { valid: false, message: "Diastolic pressure must be between 40 and 150 mmHg.", autoStatus: "Normal" };
      }
      if (sys <= dia) {
        return { valid: false, message: "Systolic pressure must be strictly greater than diastolic.", autoStatus: "Normal" };
      }
      if (sys >= 140 || dia >= 90) return { valid: true, message: "", autoStatus: "Attention" };
      if (sys >= 120 || dia >= 80) return { valid: true, message: "", autoStatus: "Elevated" };
      return { valid: true, message: "", autoStatus: "Normal" };
    }

    if (type === "sugar") {
      const num = parseFloat(trimmed);
      if (isNaN(num) || num < 30 || num > 600) {
        return { valid: false, message: "Glucose reading must be between 30 and 600 mg/dL.", autoStatus: "Normal" };
      }
      if (num >= 200 || num < 70) return { valid: true, message: "", autoStatus: "Attention" };
      if (num >= 140) return { valid: true, message: "", autoStatus: "Elevated" };
      return { valid: true, message: "", autoStatus: "Normal" };
    }

    if (type === "heart_rate") {
      const hr = parseInt(trimmed, 10);
      if (isNaN(hr) || hr < 35 || hr > 240) {
        return { valid: false, message: "Pulse rate must be an integer between 35 and 240 bpm.", autoStatus: "Normal" };
      }
      if (hr > 110 || hr < 50) return { valid: true, message: "", autoStatus: "Attention" };
      if (hr > 100) return { valid: true, message: "", autoStatus: "Elevated" };
      return { valid: true, message: "", autoStatus: "Normal" };
    }

    if (type === "spo2") {
      const spo2 = parseInt(trimmed, 10);
      if (isNaN(spo2) || spo2 < 50 || spo2 > 100) {
        return { valid: false, message: "SpO2 saturation must be between 50% and 100%.", autoStatus: "Normal" };
      }
      if (spo2 < 93) return { valid: true, message: "", autoStatus: "Attention" };
      if (spo2 < 95) return { valid: true, message: "", autoStatus: "Elevated" };
      return { valid: true, message: "", autoStatus: "Normal" };
    }

    if (type === "temp") {
      const temp = parseFloat(trimmed);
      if (isNaN(temp) || temp < 93.0 || temp > 108.0) {
        return { valid: false, message: "Body temperature must be between 93.0°F and 108.0°F.", autoStatus: "Normal" };
      }
      if (temp >= 101.0 || temp <= 95.0) return { valid: true, message: "", autoStatus: "Attention" };
      if (temp >= 99.5) return { valid: true, message: "", autoStatus: "Elevated" };
      return { valid: true, message: "", autoStatus: "Normal" };
    }

    if (type === "weight") {
      const wt = parseFloat(trimmed);
      if (isNaN(wt) || wt < 2.0 || wt > 350.0) {
        return { valid: false, message: "Body weight must be between 2.0 kg and 350.0 kg.", autoStatus: "Normal" };
      }
      return { valid: true, message: "", autoStatus: "Normal" };
    }

    return { valid: true, message: "", autoStatus: "Normal" };
  }

  // Toggle medicine
  async function handleToggleMedicine(id: string) {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, taken: !m.taken } : m)),
    );

    try {
      await fetch("/api/patient/medicines", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.error("Failed to update medication administration record", err);
    }
  }

  // Handle Vital Form Submit
  async function handleAddVital(e: React.FormEvent) {
    e.preventDefault();
    setVitalError("");

    const validation = validateVitalInput(vitalForm.type, vitalForm.value);
    if (!validation.valid) {
      setVitalError(validation.message);
      return;
    }

    try {
      const res = await fetch("/api/patient/vitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...vitalForm,
          status: validation.autoStatus,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        setVitalError(errorData.error || "Failed to record biometric vital.");
        return;
      }

      const data = await res.json();
      setVitals((prev) => [data.vital, ...prev]);
      setIsAddVitalOpen(false);
      setVitalForm({
        type: "bp",
        label: "Blood Pressure",
        value: "",
        unit: "mmHg",
        status: "Normal",
        notes: "",
      });
    } catch (err) {
      setVitalError((err as Error).message);
    }
  }

  // Handle Medicine Form Submit
  async function handleAddMed(e: React.FormEvent) {
    e.preventDefault();
    setMedError("");

    if (medForm.name.trim().length < 2) {
      setMedError("Medication name must be at least 2 characters.");
      return;
    }
    if (!medForm.dose.trim()) {
      setMedError("Dosage instruction is required.");
      return;
    }

    try {
      const res = await fetch("/api/patient/medicines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(medForm),
      });

      if (!res.ok) {
        const errorData = await res.json();
        setMedError(errorData.error || "Failed to add medication.");
        return;
      }

      const data = await res.json();
      setMedicines((prev) => [...prev, data.medicine]);
      setIsAddMedOpen(false);
      setMedForm({
        name: "",
        dose: "",
        timing: "09:00 AM",
        timeOfDay: "Morning",
        instruction: "After meal",
      });
    } catch (err) {
      setMedError((err as Error).message);
    }
  }

  // Handle Report Form Submit
  async function handleUploadReport(e: React.FormEvent) {
    e.preventDefault();
    setReportError("");

    if (!reportFile) {
      setReportError("Choose a PDF, JPG, or PNG report scan.");
      return;
    }

    if (!Object.keys(REPORT_FILE_TYPES).includes(reportFile.type)) {
      setReportError("Only PDF, JPG/JPEG, and PNG files are accepted.");
      return;
    }

    if (reportFile.size > MAX_REPORT_FILE_SIZE_BYTES) {
      setReportError("The report scan must be 10 MB or smaller.");
      return;
    }

    setIsUploadingReport(true);
    try {
      const formData = new FormData();
      formData.append("title", reportForm.title);
      formData.append("category", reportForm.category);
      formData.append("labName", reportForm.labName);
      formData.append("reportDate", reportForm.reportDate);
      formData.append("doctorName", reportForm.doctorName);
      formData.append("summary", reportForm.summary);
      formData.append("file", reportFile);

      const res = await fetch("/api/patient/reports", {
        method: "POST",
        body: formData,
      });

      const data: { error?: string; report?: ReportRecord } = await res.json();
      if (!res.ok) {
        setReportError(data.error || "Failed to upload report.");
        return;
      }

      const uploadedReport = data.report;
      if (!uploadedReport) {
        setReportError("The upload completed without a report record.");
        return;
      }

      setReports((prev) => [uploadedReport, ...prev]);
      setIsUploadReportOpen(false);
      setReportForm({
        title: "",
        category: "Blood Test",
        labName: "",
        reportDate: "",
        doctorName: "",
        summary: "",
      });
      setReportFile(null);
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : "The report could not be uploaded.",
      );
    } finally {
      setIsUploadingReport(false);
    }
  }

  // Handle Appointment Booking Submit
  async function handleBookApt(e: React.FormEvent) {
    e.preventDefault();
    setAptError("");

    if (!aptForm.date) {
      setAptError("Please select an appointment consultation date.");
      return;
    }

    if (aptForm.date < todayStr) {
      setAptError("Consultation date cannot be in the past.");
      return;
    }

    if (aptForm.date > maxDateStr) {
      setAptError("Consultations can only be scheduled up to 90 days in advance.");
      return;
    }

    try {
      const res = await fetch("/api/patient/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorName: selectedDoctor.name,
          specialty: selectedDoctor.specialty,
          hospital: selectedDoctor.hospital,
          date: aptForm.date,
          time: aptForm.time,
          mode: aptForm.mode,
          notes: aptForm.notes,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        setAptError(errorData.error || "Failed to schedule appointment.");
        return;
      }

      const data = await res.json();
      setAppointments((prev) => [data.appointment, ...prev]);
      setIsBookAptOpen(false);
      setAptForm({
        date: "",
        time: "10:00 AM",
        mode: "Video Call",
        notes: "",
      });
    } catch (err) {
      setAptError((err as Error).message);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Clinical & Emergency Bar */}
      <div className="bg-[#B4232F] px-4 py-2 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck className="h-4 w-4 shrink-0 text-red-200" />
            <span>
              24/7 National Emergency Operations: <strong className="underline">112</strong> | Ambulance Service:{" "}
              <strong className="underline">108</strong>
            </span>
          </div>
          <button
            onClick={() => setIsSosOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#B4232F] shadow-sm transition hover:bg-red-50"
          >
            <AlertTriangle className="h-3.5 w-3.5 animate-pulse text-[#B4232F]" />
            <span>{t.emergency}</span>
          </button>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B4232F] text-white shadow-md">
                <Heart className="h-6 w-6 fill-current" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-slate-900">
                  Medi<span className="text-[#B4232F]">Saathi</span>
                </span>
                <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:block">
                  {t.tagline}
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="hidden items-center gap-1.5 lg:flex">
            {(
              [
                ["overview", t.overview],
                ["vitals", t.vitals],
                ["medicines", t.medicines],
                ["reports", t.reports],
                ["appointments", t.appointments],
              ] as const
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                onClick={() => setActiveTab(tabKey)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  activeTab === tabKey
                    ? "bg-[#B4232F] text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
              <Globe className="ml-1.5 h-3.5 w-3.5 text-slate-400" />
              <button
                onClick={() => setLang("en")}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === "en" ? "bg-white text-[#B4232F] shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("hi")}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === "hi" ? "bg-white text-[#B4232F] shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                हिं
              </button>
              <button
                onClick={() => setLang("hinglish")}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === "hinglish" ? "bg-white text-[#B4232F] shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Hing
              </button>
            </div>

            {/* Profile Link */}
            <Link
              href="/patient/profile"
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:border-[#B4232F] hover:text-[#B4232F]"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {initialProfile?.fullName ? initialProfile.fullName.split(" ")[0] : t.myProfile}
              </span>
            </Link>

            {/* Sign Out */}
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 hover:border-rose-300 hover:text-rose-700 transition"
              >
                {t.signOut}
              </button>
            </form>
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="flex overflow-x-auto border-t border-slate-200 px-2 py-1.5 lg:hidden">
          {(
            [
              ["overview", t.overview],
              ["vitals", t.vitals],
              ["medicines", t.medicines],
              ["reports", t.reports],
              ["appointments", t.appointments],
            ] as const
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              onClick={() => setActiveTab(tabKey)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold ${
                activeTab === tabKey
                  ? "bg-[#B4232F] text-white"
                  : "text-slate-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content View */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div
          role="note"
          className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
        >
          <strong>Local testing only.</strong> Use fake patient information. Preloaded
          readings, medicines, reports, appointments, and provider listings are examples,
          are not verified, and must not guide medical decisions.
        </div>

        {/* Patient Status Banner */}
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-[#B4232F]">
              <User className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  Patient profile
                </span>
              </div>
              <h1 className="mt-1 text-2xl font-black text-slate-900">
                {t.welcome},{" "}
                {initialProfile?.fullName || "Your health profile"}
              </h1>
              <p className="text-xs text-slate-500">
                ABO Blood Group:{" "}
                <strong className="text-rose-700 font-bold">
                  {initialProfile?.bloodGroup || "Not added"}
                </strong>{" "}
                • Primary Phone: {initialProfile?.phone ? `+91 ${initialProfile.phone}` : "Not added"} • Known Allergies:{" "}
                <span className="font-semibold text-slate-700">
                  {initialProfile?.allergies || "Not added"}
                </span>
              </p>
            </div>
          </div>

          {/* Quick Trigger Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsSosOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-[#B4232F] hover:bg-rose-100 transition"
            >
              <AlertTriangle className="h-4 w-4" />
              <span>Emergency details</span>
            </button>
            <button
              onClick={() => setIsAddVitalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#B4232F] hover:text-[#B4232F] transition shadow-xs"
            >
              <Activity className="h-4 w-4 text-[#B4232F]" />
              <span>{t.logVital}</span>
            </button>
            <button
              onClick={() => setIsAddMedOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-[#B4232F] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] transition"
            >
              <Plus className="h-4 w-4" />
              <span>{t.addMedicine}</span>
            </button>
          </div>
        </div>

        {/* -------------------- TAB: OVERVIEW -------------------- */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Quick Stats Grid */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{t.vitals}</h2>
                  <p className="text-xs text-slate-500">{t.vitalsSubtitle}</p>
                </div>
                <button
                  onClick={() => setActiveTab("vitals")}
                  className="flex items-center gap-1 text-xs font-bold text-[#B4232F] hover:underline"
                >
                  <span>Comprehensive History</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {vitals.slice(0, 4).map((vital) => (
                  <article
                    key={vital.id}
                    className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {vital.label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                          vital.status === "Normal"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : vital.status === "Elevated"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-rose-50 text-rose-800 border-rose-200"
                        }`}
                      >
                        {vital.status}
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-2xl font-black text-slate-900">
                        {vital.value}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {vital.unit}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">
                      Archived: {vital.recordedAt}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Split Grid: Medication & Consultation */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Daily Medication Tracker */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{t.medicines}</h2>
                    <p className="text-xs text-slate-500">{t.adherence}</p>
                  </div>
                  <button
                    onClick={() => setIsAddMedOpen(true)}
                    className="flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-[#B4232F] hover:bg-rose-100 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.addMedicine}</span>
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">
                      {takenCount} of {medicines.length} doses administered today
                    </span>
                    <span className="font-black text-[#B4232F]">
                      {adherencePercent}% Adherence
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${adherencePercent}%` }}
                    />
                  </div>
                </div>

                {/* Medication Items */}
                <ul className="mt-4 divide-y divide-slate-100">
                  {medicines.map((med) => (
                    <li
                      key={med.id}
                      className="flex items-center justify-between py-3.5"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleMedicine(med.id)}
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                            med.taken
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-300 bg-white hover:border-[#B4232F]"
                          }`}
                        >
                          {med.taken && <CheckCircle2 className="h-4 w-4" />}
                        </button>
                        <div>
                          <p
                            className={`text-sm font-bold ${
                              med.taken
                                ? "text-slate-400 line-through"
                                : "text-slate-900"
                            }`}
                          >
                            {med.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {med.dose} • {med.instruction}
                          </p>
                          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B4232F]">
                            <Clock className="h-3 w-3" />
                            {med.timing}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold border ${
                          med.taken
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {med.taken ? t.takenToday : t.pendingToday}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Consultation & Reports Summary */}
              <div className="space-y-6">
                {/* Upcoming Consultation */}
                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Next appointment</h2>
                      <p className="text-xs text-slate-500">Saved appointment details</p>
                    </div>
                    <button
                      onClick={() => setIsBookAptOpen(true)}
                      className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-[#B4232F]"
                    >
                      Add appointment
                    </button>
                  </div>

                  {appointments.length > 0 ? (
                    <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                            <Stethoscope className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900">
                              {appointments[0].doctorName}
                            </h3>
                            <p className="text-xs text-blue-900 font-semibold">
                              {appointments[0].specialty}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {appointments[0].hospital}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800 border border-blue-200">
                          {appointments[0].mode}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center gap-4 border-t border-blue-200/80 pt-3 text-xs text-slate-800">
                        <span className="flex items-center gap-1.5 font-bold">
                          <Calendar className="h-3.5 w-3.5 text-blue-700" />
                          {appointments[0].date}
                        </span>
                        <span className="flex items-center gap-1.5 font-bold">
                          <Clock className="h-3.5 w-3.5 text-blue-700" />
                          {appointments[0].time}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 text-center py-6 text-xs text-slate-400">
                      No consultations currently scheduled.
                    </div>
                  )}
                </section>

                {/* Diagnostic Reports Summary */}
                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">{t.reports}</h2>
                      <p className="text-xs text-slate-500">{t.reportsSubtitle}</p>
                    </div>
                    <button
                      onClick={() => setIsUploadReportOpen(true)}
                      className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-[#B4232F]"
                    >
                      {t.uploadReport}
                    </button>
                  </div>

                  <ul className="mt-4 divide-y divide-slate-100">
                    {reports.slice(0, 2).map((rep) => (
                      <li
                        key={rep.id}
                        className="flex items-center justify-between py-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-[#B4232F]">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              {rep.title}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {rep.labName} • {rep.date}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 border border-slate-200">
                          {rep.fileMimeType ? "File attached" : "Example record"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* -------------------- TAB: VITALS -------------------- */}
        {activeTab === "vitals" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{t.vitals}</h2>
                <p className="text-xs text-slate-500">{t.vitalsSubtitle}</p>
              </div>
              <button
                onClick={() => setIsAddVitalOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-[#B4232F] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] transition"
              >
                <Plus className="h-4 w-4" />
                <span>{t.logVital}</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {vitals.map((v) => (
                <div
                  key={v.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {v.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                        v.status === "Normal"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : v.status === "Elevated"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-rose-50 text-rose-800 border-rose-200"
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-3xl font-black text-slate-900">
                      {v.value}
                    </span>
                    <span className="text-sm font-semibold text-slate-500">
                      {v.unit}
                    </span>
                  </div>

                  {v.notes && (
                    <p className="mt-2 text-xs italic text-slate-500">
                      "{v.notes}"
                    </p>
                  )}

                  <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                    Recorded: {v.recordedAt}
                  </div>
                </div>
              ))}
            </div>

            {/* Clinical Reference Standards */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
                ICMR / WHO Clinical Diagnostic Thresholds
              </h3>
              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="font-bold text-[#B4232F]">Arterial Blood Pressure (BP)</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">
                    Optimal: &lt;120/80 mmHg<br />
                    Prehypertension: 120-139 / 80-89 mmHg<br />
                    Stage 1 Hypertension: ≥140/90 mmHg
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="font-bold text-[#B4232F]">Fasting Blood Glucose</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">
                    Normal Fasting: 70 - 99 mg/dL<br />
                    Impaired Fasting (Prediabetic): 100 - 125 mg/dL<br />
                    Clinical Diabetes: ≥126 mg/dL
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="font-bold text-[#B4232F]">Pulse Rate & Oxygen Saturation</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">
                    Resting Pulse: 60 - 100 bpm<br />
                    SpO2 Normal: 95% - 100%<br />
                    Hypoxemia Warning: &lt;94% requires consult
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------- TAB: MEDICINES -------------------- */}
        {activeTab === "medicines" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{t.medicines}</h2>
                <p className="text-xs text-slate-500">{t.medicinesSubtitle}</p>
              </div>
              <button
                onClick={() => setIsAddMedOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-[#B4232F] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] transition"
              >
                <Plus className="h-4 w-4" />
                <span>{t.addMedicine}</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {medicines.map((med) => (
                <div
                  key={med.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-[#B4232F]">
                        <Pill className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="mb-1 inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          Example listing - not verified
                        </span>
                        <h3 className="font-bold text-base text-slate-900">
                          {med.name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {med.dose}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 border border-slate-200">
                      {med.timeOfDay}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="text-xs">
                      <span className="text-slate-500">Clinical Instruction: </span>
                      <strong className="text-slate-900 font-bold">{med.instruction}</strong>
                    </div>
                    <button
                      onClick={() => handleToggleMedicine(med.id)}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                        med.taken
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-[#B4232F] text-white hover:bg-[#941B25]"
                      }`}
                    >
                      {med.taken ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Administered</span>
                        </>
                      ) : (
                        <span>Mark Administered</span>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -------------------- TAB: REPORTS -------------------- */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{t.reports}</h2>
                <p className="text-xs text-slate-500">{t.reportsSubtitle}</p>
              </div>
              <button
                onClick={() => setIsUploadReportOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-[#B4232F] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] transition"
              >
                <Plus className="h-4 w-4" />
                <span>{t.uploadReport}</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-[#B4232F] border border-rose-100">
                        {rep.category}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">{rep.date}</span>
                    </div>

                    <h3 className="mt-3 font-bold text-base text-slate-900">
                      {rep.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Lab / clinic: <strong>{rep.labName}</strong>
                    </p>
                    {rep.doctorName && (
                      <p className="mt-1 text-xs text-slate-500">
                        Ordering doctor: <strong>{rep.doctorName}</strong>
                      </p>
                    )}
                    <p className="mt-3 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                      {rep.summary || "No notes added."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="font-semibold text-amber-800">
                      {rep.fileMimeType
                        ? "Not independently verified"
                        : "Example record"}
                    </span>
                    {rep.fileMimeType ? (
                      <a
                        href={`/api/patient/reports/${encodeURIComponent(rep.id)}/file`}
                        className="flex items-center gap-1 font-bold text-[#B4232F] hover:underline"
                      >
                        <FileText className="h-4 w-4" />
                        <span>Download file</span>
                      </a>
                    ) : (
                      <span className="text-slate-400">No file attached</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -------------------- TAB: APPOINTMENTS -------------------- */}
        {activeTab === "appointments" && (
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{t.appointments}</h2>
                <p className="text-xs text-slate-500">{t.appointmentsSubtitle}</p>
              </div>
            </div>

            {/* Doctors Directory */}
            <div className="grid gap-6 lg:grid-cols-3">
              {doctorsCatalog.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                        <Stethoscope className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-slate-900">
                          {doc.name}
                        </h3>
                        <p className="text-xs font-bold text-blue-700">
                          {doc.specialty}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">{doc.experience}</p>
                    <p className="mt-1 text-xs text-slate-600">{doc.hospital}</p>

                    <div className="mt-3 flex items-center justify-between text-xs border-y border-slate-100 py-2.5">
                      <span className="font-bold text-slate-700">{doc.rating}</span>
                      <span className="font-black text-emerald-700">Consultation: {doc.fee}</span>
                    </div>

                    <p className="mt-2 text-[11px] text-slate-500">
                      Clinical Schedule: {doc.timing}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setIsBookAptOpen(true);
                    }}
                    className="mt-5 w-full rounded-2xl bg-[#B4232F] py-2.5 text-xs font-bold text-white shadow-md shadow-[#B4232F]/20 transition hover:bg-[#941B25]"
                  >
                    Preview booking flow
                  </button>
                </div>
              ))}
            </div>

            {/* Booked Consultations */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">
                Scheduled Consultations
              </h3>
              <div className="mt-4 divide-y divide-slate-100">
                {appointments.map((apt) => (
                  <div key={apt.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {apt.doctorName} ({apt.specialty})
                      </p>
                      <p className="text-xs text-slate-500">
                        {apt.date} at {apt.time} • {apt.hospital}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* -------------------- MODAL: EMERGENCY SOS & MEDICAL ID -------------------- */}
      {isSosOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              onClick={() => setIsSosOpen(false)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-[#B4232F]">
                <AlertTriangle className="h-7 w-7 animate-bounce" />
              </div>
              <div>
                <h3 className="text-xl font-black text-[#B4232F]">
                  {t.emergencyCardTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  Call emergency services or view the details saved in your profile.
                </p>
              </div>
            </div>

            {/* Emergency Hotline Buttons */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              <a
                href="tel:108"
                className="flex flex-col items-center justify-center rounded-2xl bg-rose-600 p-3 text-center text-white transition hover:bg-rose-700 shadow-sm"
              >
                <Phone className="h-5 w-5" />
                <span className="mt-1 text-xs font-bold">Ambulance service (108)</span>
              </a>
              <a
                href="tel:112"
                className="flex flex-col items-center justify-center rounded-2xl bg-slate-900 p-3 text-center text-white transition hover:bg-black shadow-sm"
              >
                <Phone className="h-5 w-5" />
                <span className="mt-1 text-xs font-bold">National emergency (112)</span>
              </a>
            </div>

            {/* Emergency Details Box */}
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50/40 p-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-500 font-semibold">Patient Name:</span>
                  <p className="font-bold text-slate-900">
                    {initialProfile?.fullName || "Not added"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold">{t.bloodGroup}:</span>
                  <p className="font-black text-rose-700 text-sm">
                    {initialProfile?.bloodGroup || "Not added"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold">{t.emergencyContact}:</span>
                  <p className="font-bold text-slate-900">
                    {initialProfile?.emergencyContact ? `+91 ${initialProfile.emergencyContact}` : "Not added"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold">{t.allergies}:</span>
                  <p className="font-bold text-rose-600">
                    {initialProfile?.allergies || "Not added"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    `Emergency details: ${initialProfile?.fullName || "Not added"}, Blood Group: ${initialProfile?.bloodGroup || "Not added"}, Allergies: ${initialProfile?.allergies || "Not added"}, Emergency Contact: ${initialProfile?.emergencyContact ? `+91 ${initialProfile.emergencyContact}` : "Not added"}`,
                  );
                  alert("Emergency details copied to clipboard.");
                }}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 flex items-center justify-center gap-2"
              >
                <Share2 className="h-4 w-4" />
                <span>Copy emergency details</span>
              </button>
              <button
                onClick={() => window.print()}
                className="rounded-xl border border-slate-200 p-2.5 text-slate-700 hover:bg-slate-50"
                title="Print Emergency Identification"
              >
                <Printer className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- MODAL: RECORD BIOMETRIC VITAL -------------------- */}
      {isAddVitalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              onClick={() => {
                setIsAddVitalOpen(false);
                setVitalError("");
              }}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-black text-slate-900">{t.logVital}</h3>
            <p className="text-xs text-slate-500">Record clinical biometric metric with boundary validation</p>

            <form onSubmit={handleAddVital} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Biometric Metric Type
                </label>
                <select
                  value={vitalForm.type}
                  onChange={(e) => {
                    const val = e.target.value as VitalType;
                    const labels: Record<VitalType, { label: string; unit: string }> = {
                      bp: { label: "Blood Pressure", unit: "mmHg" },
                      sugar: { label: "Blood Sugar (Glucose)", unit: "mg/dL" },
                      heart_rate: { label: "Heart Rate", unit: "bpm" },
                      spo2: { label: "SpO2 (Oxygen Saturation)", unit: "%" },
                      temp: { label: "Body Temperature", unit: "°F" },
                      weight: { label: "Body Weight", unit: "kg" },
                    };
                    setVitalForm((prev) => ({
                      ...prev,
                      type: val,
                      label: labels[val].label,
                      unit: labels[val].unit,
                      value: "",
                    }));
                    setVitalError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm font-medium"
                >
                  <option value="bp">Blood Pressure (mmHg)</option>
                  <option value="sugar">Blood Sugar / Glucose (mg/dL)</option>
                  <option value="heart_rate">Heart Rate / Pulse (bpm)</option>
                  <option value="spo2">Oxygen Saturation SpO2 (%)</option>
                  <option value="temp">Body Temperature (°F)</option>
                  <option value="weight">Body Weight (kg)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Clinical Reading ({vitalForm.unit})
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {vitalForm.type === "bp"
                      ? "Format: 120/80"
                      : vitalForm.type === "sugar"
                        ? "Range: 30 - 600"
                        : vitalForm.type === "heart_rate"
                          ? "Range: 35 - 240"
                          : vitalForm.type === "spo2"
                            ? "Range: 50 - 100"
                            : vitalForm.type === "temp"
                              ? "Range: 93.0 - 108.0"
                              : "Range: 2.0 - 350.0"}
                  </span>
                </div>
                <input
                  type="text"
                  required
                  placeholder={
                    vitalForm.type === "bp"
                      ? "e.g. 120/80"
                      : vitalForm.type === "sugar"
                        ? "e.g. 98"
                        : vitalForm.type === "heart_rate"
                          ? "e.g. 72"
                          : vitalForm.type === "spo2"
                            ? "e.g. 99"
                            : vitalForm.type === "temp"
                              ? "e.g. 98.6"
                              : "e.g. 68.5"
                  }
                  value={vitalForm.value}
                  onChange={(e) => {
                    const v = e.target.value;
                    setVitalForm((prev) => ({ ...prev, value: v }));
                    const valRes = validateVitalInput(vitalForm.type, v);
                    if (v && !valRes.valid) {
                      setVitalError(valRes.message);
                    } else {
                      setVitalError("");
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm font-semibold text-slate-900 focus:border-[#B4232F] focus:bg-white outline-none"
                />
              </div>

              {vitalError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{vitalError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Clinical Context / Remarks (Optional)
                </label>
                <input
                  type="text"
                  maxLength={250}
                  placeholder="e.g. Resting sample, after 20 minutes rest"
                  value={vitalForm.notes}
                  onChange={(e) =>
                    setVitalForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm text-slate-900 focus:border-[#B4232F] focus:bg-white outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!vitalForm.value.trim() || !!vitalError}
                className="w-full rounded-xl bg-[#B4232F] py-3 text-sm font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] disabled:cursor-not-allowed disabled:opacity-50 transition"
              >
                Archive Biometric Reading
              </button>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- MODAL: ADD MEDICATION -------------------- */}
      {isAddMedOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              onClick={() => {
                setIsAddMedOpen(false);
                setMedError("");
              }}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-black text-slate-900">{t.addMedicine}</h3>
            <p className="text-xs text-slate-500">Configure new prescription or daily clinical supplement</p>

            <form onSubmit={handleAddMed} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Medication Name & Generic Composition
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder="e.g. Metformin Hydrochloride 500mg"
                  value={medForm.name}
                  onChange={(e) =>
                    setMedForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Dosage Prescription
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  placeholder="e.g. 1 Tablet or 5 ml Syrup"
                  value={medForm.dose}
                  onChange={(e) =>
                    setMedForm((prev) => ({ ...prev, dose: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Administration Slot
                  </label>
                  <select
                    value={medForm.timeOfDay}
                    onChange={(e) =>
                      setMedForm((prev) => ({
                        ...prev,
                        timeOfDay: e.target.value as any,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Meal Timing
                  </label>
                  <select
                    value={medForm.instruction}
                    onChange={(e) =>
                      setMedForm((prev) => ({
                        ...prev,
                        instruction: e.target.value as any,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                  >
                    <option value="After meal">After meal</option>
                    <option value="Before meal">Before meal</option>
                    <option value="Empty stomach">Empty stomach</option>
                    <option value="With food">With food</option>
                  </select>
                </div>
              </div>

              {medError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{medError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!medForm.name.trim() || !medForm.dose.trim()}
                className="w-full rounded-xl bg-[#B4232F] py-3 text-sm font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] disabled:cursor-not-allowed disabled:opacity-50 transition"
              >
                Add to Active Medication Regimen
              </button>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- MODAL: UPLOAD DIAGNOSTIC REPORT -------------------- */}
      {isUploadReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              onClick={() => {
                setIsUploadReportOpen(false);
                setReportError("");
                setReportFile(null);
              }}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-black text-slate-900">{t.uploadReport}</h3>
            <p className="mt-1 pr-8 text-xs leading-relaxed text-slate-500">
              Add the report details and scan. Files are stored locally without encryption;
              uploads are not independently verified. Do not use real patient records.
            </p>

            <form onSubmit={handleUploadReport} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Report title <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  placeholder="e.g. Comprehensive Metabolic Panel (CMP)"
                  value={reportForm.title}
                  onChange={(e) =>
                    setReportForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Report type <span className="text-rose-600">*</span>
                  </label>
                  <select
                    required
                    value={reportForm.category}
                    onChange={(e) =>
                      setReportForm((prev) => ({
                        ...prev,
                        category: e.target.value as ReportCategory,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                  >
                    {REPORT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Lab / clinic <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    placeholder="Enter lab name"
                    value={reportForm.labName}
                    onChange={(e) =>
                      setReportForm((prev) => ({ ...prev, labName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Report date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    max={reportLatestDate}
                    value={reportForm.reportDate}
                    onChange={(e) =>
                      setReportForm((prev) => ({
                        ...prev,
                        reportDate: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Ordering doctor
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    placeholder="Optional"
                    value={reportForm.doctorName}
                    onChange={(e) =>
                      setReportForm((prev) => ({
                        ...prev,
                        doctorName: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Report scan <span className="text-rose-600">*</span>
                </label>
                <input
                  type="file"
                  required
                  accept={REPORT_FILE_ACCEPT}
                  onChange={(e) => {
                    const selectedFile = e.target.files?.[0] ?? null;
                    if (
                      selectedFile &&
                      !Object.keys(REPORT_FILE_TYPES).includes(selectedFile.type)
                    ) {
                      setReportFile(null);
                      e.currentTarget.value = "";
                      setReportError("Only PDF, JPG/JPEG, and PNG files are accepted.");
                      return;
                    }
                    if (
                      selectedFile &&
                      selectedFile.size > MAX_REPORT_FILE_SIZE_BYTES
                    ) {
                      setReportFile(null);
                      e.currentTarget.value = "";
                      setReportError("The report scan must be 10 MB or smaller.");
                      return;
                    }
                    setReportFile(selectedFile);
                    setReportError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#B4232F]"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  PDF, JPG, JPEG, or PNG; maximum 10 MB.
                  {reportFile ? ` Selected: ${reportFile.name}` : ""}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Notes (optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  placeholder="Add a short note about this file"
                  value={reportForm.summary}
                  onChange={(e) =>
                    setReportForm((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                />
              </div>

              {reportError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{reportError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={
                  isUploadingReport ||
                  reportForm.title.trim().length < 3 ||
                  reportForm.labName.trim().length < 2 ||
                  !reportForm.reportDate ||
                  !reportFile
                }
                className="w-full rounded-xl bg-[#B4232F] py-3 text-sm font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] disabled:cursor-not-allowed disabled:opacity-50 transition"
              >
                {isUploadingReport ? "Uploading report..." : "Upload report"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- MODAL: SCHEDULE CONSULTATION -------------------- */}
      {isBookAptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              onClick={() => {
                setIsBookAptOpen(false);
                setAptError("");
              }}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-black text-slate-900">{t.bookAppointment}</h3>
            <p className="text-xs text-slate-500">
              Consulting Practitioner: <strong className="text-blue-700 font-bold">{selectedDoctor.name}</strong> ({selectedDoctor.specialty})
            </p>

            <form onSubmit={handleBookApt} className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Consultation Date
                  </label>
                  <span className="text-[11px] text-slate-400">Min: Today • Max: 90 Days</span>
                </div>
                <input
                  type="date"
                  required
                  min={todayStr}
                  max={maxDateStr}
                  value={aptForm.date}
                  onChange={(e) => {
                    setAptForm((prev) => ({ ...prev, date: e.target.value }));
                    setAptError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm font-semibold text-slate-900 focus:border-[#B4232F] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Appointment Slot
                  </label>
                  <select
                    value={aptForm.time}
                    onChange={(e) =>
                      setAptForm((prev) => ({ ...prev, time: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                  >
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:30 PM">02:30 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="05:30 PM">05:30 PM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Consultation Modality
                  </label>
                  <select
                    value={aptForm.mode}
                    onChange={(e) =>
                      setAptForm((prev) => ({
                        ...prev,
                        mode: e.target.value as any,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                  >
                    <option value="Video Call">Teleconsult (Encrypted Video)</option>
                    <option value="In-Person">In-Person Clinic Visit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Reason for Consultation / Presenting Symptoms
                </label>
                <input
                  type="text"
                  maxLength={300}
                  placeholder="e.g. Quarterly hypertensive follow-up, reviewing blood sugar"
                  value={aptForm.notes}
                  onChange={(e) =>
                    setAptForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm"
                />
              </div>

              {aptError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{aptError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!aptForm.date || aptForm.date < todayStr || aptForm.date > maxDateStr}
                className="w-full rounded-xl bg-[#B4232F] py-3 text-sm font-bold text-white shadow-md shadow-[#B4232F]/20 hover:bg-[#941B25] disabled:cursor-not-allowed disabled:opacity-50 transition"
              >
                Confirm Consultation Booking ({selectedDoctor.fee})
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Embedded AiSaathi Healthcare Assistant */}
      <AiSaathi />

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-[#B4232F]" />
            <span className="font-bold text-slate-900">MediSaathi</span>
            <span>— Patient health dashboard</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Health information is for tracking only, not a medical diagnosis.
          </p>
        </div>
      </footer>
    </main>
  );
}
