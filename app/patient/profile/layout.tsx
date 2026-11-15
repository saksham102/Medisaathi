import { Suspense } from "react";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  hasValidLocalPatientSession,
  SESSION_COOKIE,
} from "@/lib/local-auth";

export default function PatientProfileLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background px-4 py-10 text-foreground">
          Checking patient access...
        </main>
      }
    >
      <AuthenticatedPatientProfile>{children}</AuthenticatedPatientProfile>
    </Suspense>
  );
}

async function AuthenticatedPatientProfile({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;

  if (!(await hasValidLocalPatientSession(session))) {
    redirect("/patient/login");
  }

  return children;
}
