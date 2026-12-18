import "server-only";
import fs from "fs";
import path from "path";

import { getDatabasePool } from "@/lib/database";
import type { PatientProfile } from "@/lib/patient-profile-types";

type PatientProfileRow = PatientProfile;

const DATA_DIR = path.join(process.cwd(), ".data");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getFallbackProfiles(): Record<string, PatientProfile> {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, "profiles.json");
  if (!fs.existsSync(filePath)) {
    const defaultData: Record<string, PatientProfile> = {};
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), "utf8");
    return defaultData;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return {};
  }
}

function saveFallbackProfile(patientId: string, profile: PatientProfile) {
  ensureDataDir();
  const profiles = getFallbackProfiles();
  profiles[patientId] = profile;
  const filePath = path.join(DATA_DIR, "profiles.json");
  fs.writeFileSync(filePath, JSON.stringify(profiles, null, 2), "utf8");
}

export async function getPatientProfile(patientId: string): Promise<PatientProfile | null> {
  try {
    const rows = await getDatabasePool().query<PatientProfileRow[]>(
      `SELECT
        full_name AS fullName,
        DATE_FORMAT(date_of_birth, '%Y-%m-%d') AS dateOfBirth,
        gender,
        blood_group AS bloodGroup,
        phone,
        emergency_contact AS emergencyContact,
        allergies
      FROM patient_profiles
      WHERE patient_id = ?
      LIMIT 1`,
      [patientId],
    );

    if (rows && rows.length > 0) {
      return rows[0];
    }
  } catch (error) {
    console.warn("MariaDB unavailable; using local JSON fallback for patient profile.", (error as Error).message);
  }

  // Graceful fallback to local JSON file
  const localProfiles = getFallbackProfiles();
  return localProfiles[patientId] ?? null;
}

export async function savePatientProfile(
  patientId: string,
  profile: PatientProfile,
): Promise<void> {
  try {
    await getDatabasePool().query(
      `INSERT INTO patient_profiles (
        patient_id,
        full_name,
        date_of_birth,
        gender,
        blood_group,
        phone,
        emergency_contact,
        allergies
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        full_name = VALUES(full_name),
        date_of_birth = VALUES(date_of_birth),
        gender = VALUES(gender),
        blood_group = VALUES(blood_group),
        phone = VALUES(phone),
        emergency_contact = VALUES(emergency_contact),
        allergies = VALUES(allergies)`,
      [
        patientId,
        profile.fullName,
        profile.dateOfBirth,
        profile.gender,
        profile.bloodGroup,
        profile.phone,
        profile.emergencyContact,
        profile.allergies,
      ],
    );
  } catch (error) {
    console.warn("MariaDB unavailable during save, saving to local JSON fallback.", (error as Error).message);
  }

  // Always keep fallback synchronized
  saveFallbackProfile(patientId, profile);
}
