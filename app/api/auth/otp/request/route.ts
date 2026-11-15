import { cookies } from "next/headers";

import {
  createOtpChallengeToken,
  OTP_CHALLENGE_COOKIE,
} from "@/lib/local-auth";

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return jsonError("Local verification is disabled outside development.", 404);
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return jsonError("Send the mobile number as JSON.", 415);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return jsonError("The request body is not valid JSON.", 400);
    }

    throw error;
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("phone" in body) ||
    typeof body.phone !== "string" ||
    !/^\d{10}$/.test(body.phone)
  ) {
    return jsonError("Enter a valid 10-digit mobile number.", 400);
  }

  const token = await createOtpChallengeToken();
  const cookieStore = await cookies();

  cookieStore.set(OTP_CHALLENGE_COOKIE, token, {
    httpOnly: true,
    maxAge: 5 * 60,
    path: "/",
    sameSite: "strict",
    secure: false,
  });

  return Response.json({ message: "Local verification is ready." });
}
