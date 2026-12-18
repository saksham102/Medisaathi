"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Clock, KeyRound, ShieldCheck } from "lucide-react";

type ConsentResponse = {
  code: string;
  expiresAt: number;
};

async function getResponseError(response: Response, fallback: string) {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export default function PatientDoctorAccess() {
  const [code, setCode] = useState("");
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (expiresAt === null) {
      return;
    }

    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setRemainingSeconds(remaining);
      if (remaining === 0) {
        setCode("");
        setExpiresAt(null);
      }
    };

    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  async function createCode() {
    setError("");
    setStatus("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/patient/doctor-access", {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error(
          await getResponseError(response, "Could not create an access code."),
        );
      }

      const result: ConsentResponse = await response.json();
      setCode(result.code);
      setExpiresAt(result.expiresAt);
      setStatus("Share this code directly with the approved doctor. It works once.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create an access code.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function revokeAccess() {
    setError("");
    setStatus("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/patient/doctor-access", {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(
          await getResponseError(response, "Could not revoke doctor access."),
        );
      }

      setCode("");
      setExpiresAt(null);
      setStatus("Pending code and active doctor access have been revoked.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not revoke doctor access.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#B4232F]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Doctor access</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            You decide when to share your records. Generate a one-time code and give
            it directly to an approved doctor. The code expires after 5 minutes;
            successful access lasts up to 30 minutes and can be revoked here.
          </p>
        </div>
      </div>

      <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
        Local testing only: this app does not send an SMS, verify patient identity,
        or verify a doctor&apos;s real-world credentials. Use fake records only.
      </p>

      {code && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-800">
            One-time patient access code
          </p>
          <p className="mt-2 font-mono text-3xl font-black tracking-[0.3em] text-[#B4232F]">
            {code}
          </p>
          <p className="mt-2 flex items-center justify-center gap-1 text-xs text-rose-800">
            <Clock className="h-3.5 w-3.5" />
            Expires in {Math.floor(remainingSeconds / 60)}:
            {String(remainingSeconds % 60).padStart(2, "0")}
          </p>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
      {status && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800"
        >
          {status}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={createCode}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B4232F] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#941B25] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <KeyRound className="h-4 w-4" />
          Generate patient code
        </button>
        <button
          type="button"
          onClick={revokeAccess}
          disabled={isSubmitting}
          className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Revoke code / doctor access
        </button>
      </div>
    </section>
  );
}
