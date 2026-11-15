"use client";

import { useState } from "react";
import Link from "next/link";

export default function PatientLoginPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp" | "success">("phone");
  const [error, setError] = useState("");

  function continueToOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(phone)) {
      setError("10-digit mobile number enter karein.");
      return;
    }

    setStep("otp");
  }

  function verifyOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (otp !== "123456") {
      setError("Code sahi nahi hai. Local test ke liye 123456 enter karein.");
      return;
    }

    setStep("success");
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

              <p className="rounded-lg bg-soft p-3 text-sm text-primary">
                SMS delivery is not connected yet. Continue to test the local
                verification flow.
              </p>

              {error && <p role="alert" className="text-sm text-primary">{error}</p>}

              <button
                type="submit"
                className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Continue
              </button>
            </form>
          </>
        )}

        {step === "otp" && (
          <>
            <h1 className="mt-8 text-2xl font-bold">Verify your number</h1>
            <p className="mt-2 text-sm text-muted">
              +91 {phone} ke liye local verification code enter karein.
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

              <p className="rounded-lg bg-soft p-3 text-sm text-primary">
                Local test code: <strong>123456</strong>. No SMS is sent, and
                this code does not secure an account or medical records.
              </p>

              {error && <p role="alert" className="text-sm text-primary">{error}</p>}

              <button
                type="submit"
                className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Verify code
              </button>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setOtp("");
                  setStep("phone");
                }}
                className="w-full py-2 text-sm font-medium text-primary hover:underline"
              >
                Change mobile number
              </button>
            </form>
          </>
        )}

        {step === "success" && (
          <>
            <h1 className="mt-8 text-2xl font-bold">Verification flow complete</h1>
            <p className="mt-2 text-sm text-muted">
              Account authentication and patient data access are not connected
              yet. This step does not sign you into a real account.
            </p>
            <Link
              href="/"
              className="mt-6 block rounded-xl bg-primary px-4 py-3 text-center font-semibold text-white hover:bg-primary-hover"
            >
              Open patient dashboard
            </Link>
          </>
        )}

        <p className="mt-8 border-t border-border pt-4 text-xs leading-5 text-muted">
          Account security and SMS verification are not connected. Do not use
          this flow to access real patient information.
        </p>
      </section>
    </main>
  );
}