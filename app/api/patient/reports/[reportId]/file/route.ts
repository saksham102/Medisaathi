import { cookies } from "next/headers";

import {
  getLocalDoctorAccess,
  getLocalPatientId,
  SESSION_COOKIE,
} from "@/lib/local-auth";
import { getReportById } from "@/lib/medisaathi-store";
import {
  isReportMimeType,
  readReportFile,
} from "@/lib/report-file-storage";
import { REPORT_FILE_TYPES } from "@/lib/report-types";

type RouteContext = {
  params: Promise<{ reportId: string }>;
};

function isMissingFile(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ENOENT"
  );
}

export async function GET(_request: Request, { params }: RouteContext) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE)?.value;
  const patientId =
    (await getLocalPatientId(sessionToken)) ??
    (await getLocalDoctorAccess(sessionToken))?.patientId;
  if (!patientId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { reportId } = await params;
  const report = getReportById(patientId, reportId);
  if (!report || !isReportMimeType(report.fileMimeType)) {
    return Response.json({ error: "Report file not found." }, { status: 404 });
  }

  try {
    const file = await readReportFile(report.id, report.fileMimeType);
    const extension = REPORT_FILE_TYPES[report.fileMimeType].extension;
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": report.fileMimeType,
        "Content-Disposition": `attachment; filename="medical-report.${extension}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (isMissingFile(error)) {
      return Response.json({ error: "Report file not found." }, { status: 404 });
    }

    console.error("Could not read patient report file.", error);
    return Response.json(
      { error: "The report file could not be read." },
      { status: 500 },
    );
  }
}
