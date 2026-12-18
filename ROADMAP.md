# 🏥 MediSaathi (मेडीसाथी) — Comprehensive Product Roadmap & Technical Architecture

> **"Aapka Digital Health Companion"** — An accessible, multilingual digital healthcare companion and patient management platform designed for patients, families, and healthcare providers in India.

---

## 📌 Executive Summary

**MediSaathi** addresses the fragmented personal healthcare experience in India:
1. **Elderly & Chronic Patient Care**: Patients suffering from diabetes, hypertension, and cardiovascular issues need daily tracking, timely medicine reminders, and emergency access.
2. **Scattered Medical Documents**: Prescriptions and lab reports are frequently lost or scattered across physical paper files.
3. **Language Barriers**: Most health applications are English-only, whereas a vast majority of Indian families require Hindi or regional vernacular interfaces.
4. **Emergency Unpreparedness**: Critical medical information (blood group, allergies, past diagnoses) is rarely accessible during the "Golden Hour" of medical emergencies.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client["Next.js 16 Web Client / PWA<br/>(React 19 + Tailwind CSS v4)"]
    
    subgraph "Application Layer (Next.js App Router)"
        AuthRouter["Local & OTP Auth Engine<br/>(jose HS256 JWT)"]
        VitalsAPI["Vitals API<br/>(/api/patient/vitals)"]
        MedsAPI["Medicine Tracker API<br/>(/api/patient/medicines)"]
        ReportsAPI["Medical Vault API<br/>(/api/patient/reports)"]
        AptAPI["Doctor Booking API<br/>(/api/patient/appointments)"]
    end

    subgraph "Data & Persistence Layer"
        MariaDB[("MariaDB / MySQL Database<br/>(Structured Patient Tables)")]
        LocalJSON[("Dev / Offline Fallback Store<br/>(.data/*.json)")]
        Cloudinary[("Encrypted Medical File Storage<br/>(AWS S3 / Cloudinary)")]
    end

    subgraph "Future Integrations"
        ABDM["ABDM / NHA Sandbox<br/>(14-digit ABHA ID & PHR)"]
        GeminiAI["Gemini AI Health Assistant<br/>(OCR & Report Simplifier)"]
        EmergencySOS["Emergency SOS Dispatch<br/>(108 / 112 / SMS Gateway)"]
    end

    Client --> AuthRouter
    Client --> VitalsAPI
    Client --> MedsAPI
    Client --> ReportsAPI
    Client --> AptAPI

    VitalsAPI --> MariaDB
    VitalsAPI -.-> LocalJSON
    MedsAPI --> MariaDB
    MedsAPI -.-> LocalJSON
    ReportsAPI --> Cloudinary
    
    Client -.-> ABDM
    Client -.-> GeminiAI
    Client -.-> EmergencySOS
```

---

## 🗺️ Phased Development Roadmap

### ✅ Phase 1: Core Patient Companion & Foundational Platform *(Completed)*
- [x] **Secure Patient Authentication**: Phone OTP login flow with secure JWT HTTP-only cookies.
- [x] **Patient Profile System**: Demographics, Blood Group, Emergency Contact, and Allergies.
- [x] **Vitals & Biometric Tracker**: Logging Blood Pressure, Blood Sugar (Fasting/PP), Heart Rate, SpO2, Temperature, and Weight with clinical status indicators (Normal, Elevated, Attention).
- [x] **Dawa Saathi (Medication Tracker)**: Daily schedule (Morning, Afternoon, Evening, Night, Before/After Food) with one-click adherence marking and streak tracking.
- [x] **Emergency SOS & Digital Medical ID**: One-touch SOS dialer (108 Ambulance, 112 Emergency, 102 Helpline), medical emergency summary card, clipboard sharing, and print capability.
- [x] **Medical Records Vault**: Categorized report storage (Blood Tests, Radiology, Cardiac, Prescriptions).
- [x] **Doctor Consultation Booking**: Directory of verified doctors with specialties, consultation fees, and appointment scheduling.
- [x] **Multilingual Support**: Real-time language switcher between English, Hindi (हिन्दी), and Hinglish.
- [x] **Dual Persistence Engine**: MariaDB support with zero-setup local dev file fallback (`.data/`).

---

### 🚀 Phase 2: ABDM (Ayushman Bharat Digital Mission) Integration
*Objective: Connect MediSaathi to India's national health stack.*
- [ ] **ABHA Number Creation & Verification**:
  - Aadhaar / Mobile OTP-based 14-digit ABHA creation.
  - Integration with the National Health Authority (NHA) Sandbox API.
- [ ] **Health Information Provider (HIP) & User (HIU) Gateways**:
  - Linking hospital diagnostic labs and clinics via ABDM Consent Manager.
  - Ingesting official FHIR R4-compliant diagnostic reports and discharge summaries directly into MediSaathi.
- [ ] **Digital Prescription Standard**:
  - Standardized medicine schemas conforming to National Digital Health Mission (NDHM) guidelines.

---

### 🧠 Phase 3: AI-Powered Health Intelligence ("AI Saathi")
*Objective: Transform passive data into actionable health insights for patients.*
- [ ] **Prescription & Lab OCR Engine**:
  - Take a photo of a doctor's handwritten prescription or printed lab report.
  - Gemini Flash Vision extracts medicine names, dosages, and schedules automatically.
- [ ] **Plain-Language Report Explainer**:
  - Breaks down complex lab jargon (e.g., HbA1c, SGPT/SGOT, Lipid Profile) into simple Hindi and English explanations.
  - Answers questions: *"What does my high triglyceride reading mean, and what food should I avoid?"*
- [ ] **Intelligent Vital Trend Detection**:
  - Warns the patient and doctor when a multi-day systolic blood pressure trend rises abnormally.

---

### 📞 Phase 4: Teleconsultation & Live Clinical Care
*Objective: Seamless doctor-patient video visits and e-prescriptions.*
- [ ] **In-App Video Consultations**:
  - WebRTC integration (via LiveKit, 100ms, or Agora) with low-latency support for 4G/5G networks.
- [ ] **Doctor EMR Portal**:
  - Secure clinical portal where doctors view patient vitals history, past reports, and issue digitally signed e-prescriptions.
- [ ] **Pharmacy & Diagnostic Home Pickup**:
  - Partner integrations (e.g., Tata 1mg, Apollo 24/7, Pharmeasy) for 1-click medicine ordering and lab test home sample collection.

---

### 👨‍👩‍👧 Phase 5: Caregiver & Family Mode ("Parivaar Saathi")
*Objective: Empower adult children to monitor elderly parents' health remotely.*
- [ ] **Multi-Profile Switching**: Single family guardian account managing parents and children.
- [ ] **Automated WhatsApp / SMS Alert Gateways**:
  - Instant WhatsApp notification to caregiver if an elderly parent forgets morning medications or logs a high BP reading.
- [ ] **Caregiver Health Summary**: Weekly digest of parent's adherence and vitals sent to caregiver.

---

### 🔒 Phase 6: Enterprise Security, Compliance & Nationwide Deployment
*Objective: Full medical data protection and production scalability.*
- [ ] **Compliance Standards**:
  - DISHA (Digital Information Security in Healthcare Act) compliance.
  - ISO 27001 and HIPAA guidelines for end-to-end data encryption in transit (TLS 1.3) and at rest (AES-256).
- [ ] **Offline-First PWA (Progressive Web App)**:
  - Service workers and IndexedDB caching for smooth functionality in rural Tier-3 / Tier-4 areas with intermittent connectivity.
- [ ] **Production Infrastructure**:
  - Dockerized container deployment on Vercel / AWS ECS with managed MariaDB/PostgreSQL (AWS RDS).

---

## 🛠️ Tech Stack & Architecture Standards

| Tier | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | **Next.js 16.4+ (App Router)** | High performance, Partial Prerendering (PPR), Turbopack |
| **UI Library** | **React 19 & Tailwind CSS v4** | Accessible, responsive, modern healthcare design system |
| **Icons & Visuals** | **Lucide React** | Clinical iconography and clear status indicators |
| **Database** | **MariaDB 10+ / PostgreSQL** | Relational integrity for profiles, vitals, and logs |
| **Auth & Security** | **Jose (JWT HS256/RS256)** | Stateless, secure HTTP-only cookie session handling |
| **AI Services** | **Gemini API** | Lab report OCR and patient health question answering |
| **DevOps / Hosting** | **Vercel / Docker / AWS** | Scalable serverless edge deployment |

---

## 📋 Running & Testing MediSaathi Locally

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create or verify `.env.local`:
   ```env
   AUTH_SECRET=your-random-32-byte-secret
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=medisaathi_dev
   ```
   *(Note: If MariaDB is not running, the application automatically uses the local `.data/` JSON fallback without interrupting development).*

3. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Test Sign-In**:
   - Mobile: Any 10-digit number (e.g. `9876543210`)
   - Development OTP: `123456`
