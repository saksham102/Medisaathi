import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";

import { getLocalPatientId, SESSION_COOKIE } from "@/lib/local-auth";
import {
  addReport,
  getReports,
  type ReportRecord,
} from "@/lib/medisaathi-store";
import {
  MAX_REPORT_FILE_SIZE_BYTES,
  REPORT_CATEGORIES,
  REPORT_FILE_TYPES,
  type ReportCategory,
  type ReportMimeType,
} from "@/lib/report-types";
import {
  isReportMimeType,
  removeReportFile,
  storeReportFile,
} from "@/lib/report-file-storage";

const MAX_MULTIPART_BODY_SIZE = MAX_REPORT_FILE_SIZE_BYTES + 1024 * 1024;

class UploadBodyTooLargeError extends Error {
  constructor() {
    super("Multipart upload body exceeds the allowed size.");
  }
}

async function getAuthPatientId() {
  const cookieStore = await cookies();
  return getLocalPatientId(cookieStore.get(SESSION_COOKIE)?.value);
}

function isReportCategory(value: string): value is ReportCategory {
  return (REPORT_CATEGORIES as readonly string[]).includes(value);
}

function isValidReportDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const reportDate = new Date(Date.UTC(year, month - 1, day));
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  return (
    reportDate.getUTCFullYear() === year &&
    reportDate.getUTCMonth() === month - 1 &&
    reportDate.getUTCDate() === day &&
    reportDate.getTime() <= today
  );
}

function hasExpectedSignature(bytes: Uint8Array, mimeType: ReportMimeType) {
  if (mimeType === "application/pdf") {
    return Buffer.from(bytes.subarray(0, 5)).toString("ascii") === "%PDF-";
  }

  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  );
}

function sanitizeFileName(fileName: string) {
  return (
    fileName
      .replace(/[\\/]/g, "_")
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .trim()
      .slice(0, 140) || "report"
  );
}

async function parseBoundedFormData(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) {
    throw new Error("Missing multipart request body.");
  }

  const chunks: Uint8Array[] = [];
  let totalSize = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      totalSize += value.byteLength;
      if (totalSize > MAX_MULTIPART_BODY_SIZE) {
        await reader.cancel();
        throw new UploadBodyTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalSize);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const boundedRequest = new Request(request.url, {
    method: "POST",
    headers: {
      "Content-Type": request.headers.get("content-type") ?? "",
    },
    body,
  });
  return boundedRequest.formData();
}

export async function GET() {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const reports = getReports(patientId);
  return Response.json({ reports });
}

export async function POST(request: Request) {
  const patientId = await getAuthPatientId();
  if (!patientId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;")) {
    return Response.json(
      { error: "Upload the report as a multipart form with a file." },
      { status: 415 },
    );
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const bodyLength = Number(contentLength);
    if (!Number.isSafeInteger(bodyLength) || bodyLength < 0) {
      return Response.json({ error: "Invalid upload size." }, { status: 400 });
    }
    if (bodyLength > MAX_MULTIPART_BODY_SIZE) {
      return Response.json(
        { error: "The upload request is too large. Maximum file size is 10 MB." },
        { status: 413 },
      );
    }
  }

  let formData: FormData;
  try {
    formData = await parseBoundedFormData(request);
  } catch (error) {
    if (error instanceof UploadBodyTooLargeError) {
      return Response.json(
        { error: "The upload request is too large. Maximum file size is 10 MB." },
        { status: 413 },
      );
    }
    console.warn("Could not parse patient report upload form data.", error);
    return Response.json(
      { error: "The upload form is invalid or could not be read." },
      { status: 400 },
    );
  }

  const titleEntry = formData.get("title");
  const categoryEntry = formData.get("category");
  const labNameEntry = formData.get("labName");
  const reportDateEntry = formData.get("reportDate");
  const doctorNameEntry = formData.get("doctorName");
  const summaryEntry = formData.get("summary");
  const fileEntry = formData.get("file");

  if (
    typeof titleEntry !== "string" ||
    titleEntry.trim().length < 3 ||
    titleEntry.trim().length > 120
  ) {
    return Response.json(
      { error: "Report title must be between 3 and 120 characters." },
      { status: 400 },
    );
  }

  if (typeof categoryEntry !== "string" || !isReportCategory(categoryEntry)) {
    return Response.json({ error: "Choose a valid report type." }, { status: 400 });
  }

  if (
    typeof labNameEntry !== "string" ||
    labNameEntry.trim().length < 2 ||
    labNameEntry.trim().length > 120
  ) {
    return Response.json(
      { error: "Lab or clinic name must be between 2 and 120 characters." },
      { status: 400 },
    );
  }

  if (
    typeof reportDateEntry !== "string" ||
    !isValidReportDate(reportDateEntry)
  ) {
    return Response.json(
      { error: "Enter a valid report date that is not in the future." },
      { status: 400 },
    );
  }

  if (
    doctorNameEntry !== null &&
    (typeof doctorNameEntry !== "string" || doctorNameEntry.trim().length > 120)
  ) {
    return Response.json(
      { error: "Ordering doctor name must be no more than 120 characters." },
      { status: 400 },
    );
  }

  if (
    summaryEntry !== null &&
    (typeof summaryEntry !== "string" || summaryEntry.trim().length > 500)
  ) {
    return Response.json(
      { error: "Notes must be no more than 500 characters." },
      { status: 400 },
    );
  }

  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return Response.json({ error: "Choose a report scan to upload." }, { status: 400 });
  }

  if (fileEntry.size > MAX_REPORT_FILE_SIZE_BYTES) {
    return Response.json(
      { error: "The report scan must be 10 MB or smaller." },
      { status: 413 },
    );
  }

  const mimeType = fileEntry.type;
  if (!isReportMimeType(mimeType)) {
    return Response.json(
      { error: "Only PDF, JPG/JPEG, and PNG files are accepted." },
      { status: 415 },
    );
  }

  const extension = fileEntry.name.slice(fileEntry.name.lastIndexOf(".")).toLowerCase();
  const expectedExtensions =
    mimeType === "image/jpeg"
      ? [".jpg", ".jpeg"]
      : [`.${REPORT_FILE_TYPES[mimeType].extension}`];

  if (!expectedExtensions.includes(extension)) {
    return Response.json(
      { error: "File extension does not match the selected file type." },
      { status: 415 },
    );
  }

  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await fileEntry.arrayBuffer());
  } catch (error) {
    console.warn("Could not read uploaded patient report file.", error);
    return Response.json(
      { error: "The selected report file could not be read." },
      { status: 400 },
    );
  }

  if (!hasExpectedSignature(bytes, mimeType)) {
    return Response.json(
      { error: "The file content does not match its PDF or image type." },
      { status: 415 },
    );
  }

  const id = randomUUID();
  const report: Omit<ReportRecord, "patientId"> = {
    id,
    title: titleEntry.trim(),
    category: categoryEntry,
    date: new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
      year: "numeric",
    }).format(new Date(`${reportDateEntry}T00:00:00.000Z`)),
    labName: labNameEntry.trim(),
    doctorName:
      typeof doctorNameEntry === "string" ? doctorNameEntry.trim() || undefined : undefined,
    summary: typeof summaryEntry === "string" ? summaryEntry.trim() : "",
    fileType: REPORT_FILE_TYPES[mimeType].label,
    fileMimeType: mimeType,
    fileName: sanitizeFileName(fileEntry.name),
    fileSizeBytes: fileEntry.size,
    status: "Pending",
  };

  let fileStored = false;
  try {
    await storeReportFile(id, mimeType, bytes);
    fileStored = true;
    const newReport = addReport(patientId, report);
    return Response.json(
      {
        report: newReport,
        message: "Report uploaded. Its details have not been independently verified.",
      },
      { status: 201 },
    );
  } catch (error) {
    if (fileStored) {
      try {
        await removeReportFile(id, mimeType);
      } catch (cleanupError) {
        console.error("Could not clean up report file after save failure.", cleanupError);
      }
    }

    console.error("Could not store patient report upload.", error);
    return Response.json(
      { error: "The report could not be saved. Check local storage and try again." },
      { status: 500 },
    );
  }
}
