"use client";

import { useState } from "react";

export default function PatientLoginPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp" | "success">("phone");
  const [error, setError] = useState("");

  function sendDemoOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(phone)) {
      setError("10-digit mobile number enter karein.");
      return;
    }

    setStep("otp");
  }

  function verifyDemoOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (otp !== "123456") {
      setError("Demo OTP sahi nahi hai. 123456 try karein.");
      return;
    }

    setStep("success");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <a href="#" className="text-xl font-bold text-teal-700">
          MediSaathi
        </a>

        {step === "phone" && (
          <>
            <h1 className="mt-8 text-2xl font-bold">Patient login</h1>
            <p className="mt-2 text-sm text-slate-600">
              Apne mobile number se aage badhein.
            </p>

            <form onSubmit={sendDemoOtp} className="mt-6 space-y-4">
              <label className="block text-sm font-medium" htmlFor="phone">
                Mobile number
              </label>
              <div className="flex rounded-xl border border-slate-300 focus-within:border-teal-600">
                <span className="border-r border-slate-200 px-3 py-3 text-slate-500">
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
                  className="min-w-0 flex-1 rounded-r-xl px-3 py-3 outline-none"
                  required
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button
                type="submit"
                className="w-full rounded-xl bg-teal-700 px-4 py-3 font-semibold text-white hover:bg-teal-800"
              >
                Send demo OTP
              </button>
            </form>
          </>
        )}

        {step === "otp" && (
          <>
            <h1 className="mt-8 text-2xl font-bold">Verify your number</h1>
            <p className="mt-2 text-sm text-slate-600">
              +91 {phone} par bheja gaya OTP enter karein.
            </p>

            <form onSubmit={verifyDemoOtp} className="mt-6 space-y-4">
              <label className="block text-sm font-medium" htmlFor="otp">
                6-digit demo OTP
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
                placeholder="Enter 123456"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 tracking-[0.3em] outline-none focus:border-teal-600"
                required
              />

              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                Prototype only: demo OTP is <strong>123456</strong>. No SMS is
                sent.
              </p>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button
                type="submit"
                className="w-full rounded-xl bg-teal-700 px-4 py-3 font-semibold text-white hover:bg-teal-800"
              >
                Verify demo OTP
              </button>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setOtp("");
                  setStep("phone");
                }}
                className="w-full py-2 text-sm font-medium text-teal-700 hover:underline"
              >
                Change mobile number
              </button>
            </form>
          </>
        )}

        {step === "success" && (
          <>
            <h1 className="mt-8 text-2xl font-bold">Demo login complete</h1>
            <p className="mt-2 text-sm text-slate-600">
              Yeh sirf screen-flow demo hai. Abhi account ya patient data
              authenticate nahi hua.
            </p>
            <a
              href="#"
              className="mt-6 block rounded-xl bg-teal-700 px-4 py-3 text-center font-semibold text-white hover:bg-teal-800"
            >
              Dashboard preview dekhein
            </a>
          </>
        )}

        <p className="mt-8 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
          Prototype only. Is demo login ko real accounts ya medical records ke
          liye use na karein.
        </p>
      </section>
    </main>
  );
}