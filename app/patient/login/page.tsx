"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

async function getErrorMessage(response: Response, fallback: string) {
  const body: unknown = await response.json();

  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }

  return fallback;
}

export default function PatientLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const localTesting = process.env.NODE_ENV === "development";

  async function continueToOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(phone)) {
      setError("10-digit mobile number enter karein.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Could not start verification."),
        );
      }

      setOtp("");
      setStep("otp");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not start verification.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function verifyOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: otp }),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Could not verify the code."),
        );
      }

      router.replace("/");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not verify the code.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <section className="w-full max-w-md rounded-3xl border border-border bg-white p-8 shadow-sm">
        <Link href="/" className="text-xl font-bold text-primary">
          MediSaathi
        </Link>

        {step === "phone" && (
          <>
            <h1 className="mt-8 text-2xl font-bold">Patient login</h1>
            <p className="mt-2 text-sm text-muted">
              Apne mobile number se aage badhein.
            </p>

            <form onSubmit={continueToOtp} className="mt-6 space-y-4">
              <label className="block text-sm font-medium" htmlFor="phone">
                Mobile number
              </label>
              <div className="flex rounded-xl border border-border focus-within:border-primary">
                <span className="border-r border-border px-3 py-3 text-muted">
                  +91
                </span>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value.replace(/\D/g, ""))
                  }
                  placeholder="10-digit number"
                  className="min-w-0 flex-1 rounded-r-xl px-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  required
                />
              </div>

              {localTesting ? (
                <p className="rounded-lg bg-soft p-3 text-sm text-primary">
                  Development-only local sign-in. No SMS is sent and the
                  entered mobile number is not verified.
                </p>
              ) : (
                <p className="rounded-lg bg-soft p-3 text-sm text-primary">
                  Patient authentication is not configured in this environment.
                </p>
              )}

              {error && <p role="alert" className="text-sm text-primary">{error}</p>}

              <button
                type="submit"
                disabled={!localTesting || isSubmitting}
                className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {isSubmitting ? "Please wait..." : "Continue"}
              </button>
            </form>
          </>
        )}

        {step === "otp" && (
          <>
            <h1 className="mt-8 text-2xl font-bold">Verify your number</h1>
            <p className="mt-2 text-sm text-muted">
              Local verification code enter karein.
            </p>

            <form onSubmit={verifyOtp} className="mt-6 space-y-4">
              <label className="block text-sm font-medium" htmlFor="otp">
                6-digit code
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter the code"
                className="w-full rounded-xl border border-border px-4 py-3 tracking-[0.3em] outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                required
              />

              {localTesting && (
                <p className="rounded-lg bg-soft p-3 text-sm text-primary">
                  Local test code: <strong>123456</strong>. This only creates
                  a local session and does not verify identity.
                </p>
              )}

              {error && <p role="alert" className="text-sm text-primary">{error}</p>}

              <button
                type="submit"
                disabled={!localTesting || isSubmitting}
                className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {isSubmitting ? "Please wait..." : "Verify code"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setOtp("");
                  setStep("phone");
                }}
                disabled={isSubmitting}
                className="w-full py-2 text-sm font-medium text-primary hover:underline"
              >
                Change mobile number
              </button>
            </form>
          </>
        )}

        <p className="mt-8 border-t border-border pt-4 text-xs leading-5 text-muted">
          This local flow does not verify a real account or protect medical
          records. Do not enter real patient information.
        </p>
      </section>
    </main>
  );
}