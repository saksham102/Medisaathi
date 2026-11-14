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
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="#" className="text-xl font-bold text-teal-700">
            MediSaathi
          </a>
          <nav className="hidden gap-6 text-sm text-slate-600 sm:flex">
            <a href="#readings" className="hover:text-teal-700">Health readings</a>
            <a href="#medicines" className="hover:text-teal-700">Medicines</a>
            <a href="#reports" className="hover:text-teal-700">Reports</a>
          </nav>
          <div className="rounded-full bg-teal-50 px-4 py-2 text-sm font-medium text-teal-800">
            Demo patient
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8">
        <section className="mb-8">
          <p className="text-sm font-medium text-teal-700">PATIENT DASHBOARD</p>
          <h1 className="mt-2 text-3xl font-bold">Good morning, Saksham</h1>
          <p className="mt-2 text-slate-600">
            Your health information and updates in one place.
          </p>
        </section>

        <section id="readings" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {readings.map((reading) => (
            <article key={reading.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{reading.label}</p>
              <p className="mt-3 text-3xl font-bold">
                {reading.value} <span className="text-sm font-medium text-slate-500">{reading.unit}</span>
              </p>
              <p className="mt-3 text-sm text-emerald-700">
                {reading.status} <span className="text-slate-500">· Sample reading</span>
              </p>
            </article>
          ))}
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section id="medicines" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">My medicines</h2>
              <span className="text-sm text-slate-500">Demo data</span>
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {medicines.map((medicine) => (
                <li key={medicine.name} className="py-4">
                  <p className="font-medium">{medicine.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{medicine.dose}</p>
                  <p className="mt-1 text-xs text-teal-700">{medicine.time}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="reports" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent reports</h2>
              <span className="text-sm text-slate-500">Demo data</span>
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {reports.map((report) => (
                <li key={report.name} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-medium">{report.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{report.date}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
                    {report.type}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          Prototype only: sample information, not real medical advice or patient data.
        </p>
      </div>
    </main>
  );
}