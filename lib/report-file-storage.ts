import "server-only";

import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { REPORT_FILE_TYPES, type ReportMimeType } from "@/lib/report-types";

const REPORT_UPLOAD_DIRECTORY = path.join(process.cwd(), ".data", "uploads");
const REPORT_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isReportMimeType(value: unknown): value is ReportMimeType {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(REPORT_FILE_TYPES, value)
  );
}

function getStoredFilePath(reportId: string, mimeType: ReportMimeType) {
  if (!REPORT_ID_PATTERN.test(reportId)) {
    throw new Error("Invalid report file identifier.");
  }

  return path.join(
    REPORT_UPLOAD_DIRECTORY,
    `${reportId}.${REPORT_FILE_TYPES[mimeType].extension}`,
  );
}

export async function storeReportFile(
  reportId: string,
  mimeType: ReportMimeType,
  file: Uint8Array,
) {
  await mkdir(REPORT_UPLOAD_DIRECTORY, { recursive: true });
  await writeFile(getStoredFilePath(reportId, mimeType), file, {
    flag: "wx",
    mode: 0o600,
  });
}

export async function readReportFile(
  reportId: string,
  mimeType: ReportMimeType,
) {
  return readFile(getStoredFilePath(reportId, mimeType));
}

export async function removeReportFile(
  reportId: string,
  mimeType: ReportMimeType,
) {
  try {
    await unlink(getStoredFilePath(reportId, mimeType));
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
}
