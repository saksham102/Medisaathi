import { cookies } from "next/headers";

import {
  createLocalSessionToken,
  createOtpChallengeToken,
  LOCAL_TEST_OTP,
  OTP_CHALLENGE_COOKIE,
  OTP_CHALLENGE_MAX_ATTEMPTS,
  readOtpChallengeToken,
  SESSION_COOKIE,
} from "@/lib/local-auth";

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return jsonError("Local verification is disabled outside development.", 404);
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return jsonError("Send the verification code as JSON.", 415);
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

  const code =
    typeof body === "object" &&
    body !== null &&
    "code" in body &&
    typeof body.code === "string"
      ? body.code
      : "";
  const cookieStore = await cookies();
  const challenge = await readOtpChallengeToken(
    cookieStore.get(OTP_CHALLENGE_COOKIE)?.value,
  );

  if (!challenge) {
    cookieStore.delete(OTP_CHALLENGE_COOKIE);
    return jsonError("Request a new local verification code first.", 401);
  }

  if (!/^\d{6}$/.test(code)) {
    return jsonError("Enter a 6-digit verification code.", 400);
  }

  if (code !== LOCAL_TEST_OTP) {
    const attempts = challenge.attempts + 1;

    if (attempts >= OTP_CHALLENGE_MAX_ATTEMPTS) {
      cookieStore.delete(OTP_CHALLENGE_COOKIE);
      return jsonError("Too many attempts. Request a new local code.", 429);
    }

    const nextToken = await createOtpChallengeToken(
      attempts,
      challenge.expiresAt,
    );

    cookieStore.set(OTP_CHALLENGE_COOKIE, nextToken, {
      httpOnly: true,
      maxAge: Math.max(1, challenge.expiresAt - Math.floor(Date.now() / 1000)),
      path: "/",
      sameSite: "strict",
      secure: false,
    });

    return jsonError("The verification code is incorrect.", 401);
  }

  const sessionToken = await createLocalSessionToken();

  cookieStore.delete(OTP_CHALLENGE_COOKIE);
  cookieStore.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    maxAge: 30 * 60,
    path: "/",
    sameSite: "strict",
    secure: false,
  });

  return Response.json({ message: "Local sign-in complete." });
}
