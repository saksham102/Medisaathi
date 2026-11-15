import { cookies } from "next/headers";

import { OTP_CHALLENGE_COOKIE, SESSION_COOKIE } from "@/lib/local-auth";

export async function POST(request: Request) {
  const cookieStore = await cookies();

  cookieStore.delete(OTP_CHALLENGE_COOKIE);
  cookieStore.delete(SESSION_COOKIE);

  return Response.redirect(new URL("/patient/login", request.url), 303);
}
