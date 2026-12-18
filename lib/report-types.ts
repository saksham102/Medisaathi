export const REPORT_CATEGORIES = [
  "Blood Test",
  "Radiology",
  "Cardiac",
  "Prescription",
  "General",
] as const;

export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export const REPORT_FILE_TYPES = {
  "application/pdf": { extension: "pdf", label: "PDF" },
  "image/jpeg": { extension: "jpg", label: "JPG" },
  "image/png": { extension: "png", label: "PNG" },
} as const;

export type ReportMimeType = keyof typeof REPORT_FILE_TYPES;

export const REPORT_FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";
export const MAX_REPORT_FILE_SIZE_BYTES = 10 * 1024 * 1024;
