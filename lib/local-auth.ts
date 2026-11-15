import "server-only";

import { errors, SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "medisaathi_session";
export const OTP_CHALLENGE_COOKIE = "medisaathi_otp_challenge";
export const LOCAL_TEST_OTP = "123456";
export const OTP_CHALLENGE_MAX_ATTEMPTS = 5;

type OtpChallenge = {
  attempts: number;
  expiresAt: number;
};

function isLocalAuthEnabled() {
  return process.env.NODE_ENV === "development";
}

function getSigningKey() {
  if (!isLocalAuthEnabled()) {
    throw new Error("Local authentication is only available in development.");
  }

  const secret = process.env.AUTH_SECRET;
  const key = secret ? new TextEncoder().encode(secret) : null;

  if (!key || key.byteLength < 32) {
    throw new Error("AUTH_SECRET must contain at least 32 bytes.");
  }

  return key;
}

export async function createOtpChallengeToken(attempts = 0, expiresAt?: number) {
  const token = new SignJWT({ attempts, purpose: "local-otp" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt();

  token.setExpirationTime(expiresAt ?? "5m");

  return token.sign(getSigningKey());
}

export async function readOtpChallengeToken(
  token: string | undefined,
): Promise<OtpChallenge | null> {
  if (!token || !isLocalAuthEnabled()) {
    return null;
  }

  const key = getSigningKey();

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });

    if (
      payload.purpose !== "local-otp" ||
      typeof payload.attempts !== "number" ||
      !Number.isInteger(payload.attempts) ||
      payload.attempts < 0 ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    return { attempts: payload.attempts, expiresAt: payload.exp };
  } catch (error) {
    if (error instanceof errors.JOSEError) {
      return null;
    }

    throw error;
  }
}

export async function createLocalSessionToken() {
  return new SignJWT({ localOnly: true, role: "patient" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("local-patient")
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(getSigningKey());
}

export async function hasValidLocalPatientSession(token: string | undefined) {
  if (!token || !isLocalAuthEnabled()) {
    return false;
  }

  const key = getSigningKey();

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });

    return (
      payload.sub === "local-patient" &&
      payload.role === "patient" &&
      payload.localOnly === true
    );
  } catch (error) {
    if (error instanceof errors.JOSEError) {
      return false;
    }

    throw error;
  }
}
