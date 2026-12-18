import "server-only";

import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const CONSENT_FILE = path.join(process.cwd(), ".data", "doctor-consent.json");
const CONSENT_CODE_TTL_MS = 5 * 60 * 1000;
const DOCTOR_ACCESS_TTL_MS = 30 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

type ConsentRecord = {
  id: string;
  patientId: string;
  codeHash: string | null;
  codeExpiresAt: number;
  failedAttempts: number;
  doctorId: string | null;
  accessExpiresAt: number | null;
};

let writeQueue = Promise.resolve();

function serialize<T>(operation: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(operation);
  writeQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

function getCodeHash(code: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || new TextEncoder().encode(secret).byteLength < 32) {
    throw new Error("AUTH_SECRET must contain at least 32 bytes.");
  }

  return createHmac("sha256", secret).update(code).digest("hex");
}

async function readConsentRecord(): Promise<ConsentRecord | null> {
  let contents: string;
  try {
    contents = await readFile(CONSENT_FILE, "utf8");
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return null;
    }

    throw error;
  }

  const value: unknown = JSON.parse(contents);
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !("patientId" in value) ||
    typeof value.patientId !== "string" ||
    !("codeHash" in value) ||
    !(typeof value.codeHash === "string" || value.codeHash === null) ||
    !("codeExpiresAt" in value) ||
    typeof value.codeExpiresAt !== "number" ||
    !("failedAttempts" in value) ||
    typeof value.failedAttempts !== "number" ||
    !("doctorId" in value) ||
    !(typeof value.doctorId === "string" || value.doctorId === null) ||
    !("accessExpiresAt" in value) ||
    !(typeof value.accessExpiresAt === "number" || value.accessExpiresAt === null)
  ) {
    throw new Error("Doctor consent storage contains an invalid record.");
  }

  return {
    id: value.id,
    patientId: value.patientId,
    codeHash: value.codeHash,
    codeExpiresAt: value.codeExpiresAt,
    failedAttempts: value.failedAttempts,
    doctorId: value.doctorId,
    accessExpiresAt: value.accessExpiresAt,
  };
}

async function writeConsentRecord(record: ConsentRecord | null) {
  await mkdir(path.dirname(CONSENT_FILE), { recursive: true });

  if (record === null) {
    try {
      await unlink(CONSENT_FILE);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        return;
      }

      throw error;
    }
    return;
  }

  const temporaryFile = `${CONSENT_FILE}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporaryFile, JSON.stringify(record), {
      flag: "wx",
      mode: 0o600,
    });
    await rename(temporaryFile, CONSENT_FILE);
  } catch (error) {
    try {
      await unlink(temporaryFile);
    } catch (cleanupError) {
      if (
        typeof cleanupError !== "object" ||
        cleanupError === null ||
        !("code" in cleanupError) ||
        cleanupError.code !== "ENOENT"
      ) {
        console.error("Could not clean up temporary doctor consent data.", cleanupError);
      }
    }
    throw error;
  }
}

export async function createPatientDoctorConsent(patientId: string) {
  return serialize(async () => {
    const code = randomInt(0, 100_000_000).toString().padStart(8, "0");
    const expiresAt = Date.now() + CONSENT_CODE_TTL_MS;

    await writeConsentRecord({
      id: randomUUID(),
      patientId,
      codeHash: getCodeHash(code),
      codeExpiresAt: expiresAt,
      failedAttempts: 0,
      doctorId: null,
      accessExpiresAt: null,
    });

    return { code, expiresAt };
  });
}

export async function redeemPatientDoctorConsent(
  code: string,
  doctorId: string,
):
  Promise<
    | { ok: true; consentId: string; patientId: string; expiresAt: number }
    | { ok: false }
  > {
  return serialize(async () => {
    const record = await readConsentRecord();
    if (!record || record.codeHash === null) {
      return { ok: false };
    }

    if (Date.now() >= record.codeExpiresAt) {
      await writeConsentRecord(null);
      return { ok: false };
    }

    if (!/^\d{8}$/.test(code)) {
      record.failedAttempts += 1;
      await writeConsentRecord(
        record.failedAttempts >= MAX_FAILED_ATTEMPTS ? null : record,
      );
      return { ok: false };
    }

    const submittedHash = Buffer.from(getCodeHash(code), "hex");
    const expectedHash = Buffer.from(record.codeHash, "hex");
    if (
      submittedHash.length !== expectedHash.length ||
      !timingSafeEqual(submittedHash, expectedHash)
    ) {
      record.failedAttempts += 1;
      await writeConsentRecord(
        record.failedAttempts >= MAX_FAILED_ATTEMPTS ? null : record,
      );
      return { ok: false };
    }

    const accessExpiresAt = Date.now() + DOCTOR_ACCESS_TTL_MS;
    record.codeHash = null;
    record.doctorId = doctorId;
    record.accessExpiresAt = accessExpiresAt;
    await writeConsentRecord(record);

    return {
      ok: true,
      consentId: record.id,
      patientId: record.patientId,
      expiresAt: accessExpiresAt,
    };
  });
}

export async function isDoctorConsentActive(
  consentId: string,
  doctorId: string,
  patientId: string,
) {
  const record = await readConsentRecord();
  return (
    record !== null &&
    record.id === consentId &&
    record.doctorId === doctorId &&
    record.patientId === patientId &&
    record.codeHash === null &&
    record.accessExpiresAt !== null &&
    Date.now() < record.accessExpiresAt
  );
}

export async function revokePatientDoctorConsent(patientId: string) {
  return serialize(async () => {
    const record = await readConsentRecord();
    if (record?.patientId === patientId) {
      await writeConsentRecord(null);
    }
  });
}
