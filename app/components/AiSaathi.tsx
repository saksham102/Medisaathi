"use client";

import { useState, type FormEvent } from "react";
import {
  Bot,
  ChevronDown,
  LoaderCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  text: string;
};

const welcomeMessage: Message = {
  role: "assistant",
  text: "Hello! I am your AI Saathi health information assistant. I can explain medical terms and help you prepare questions for your clinician. I cannot diagnose conditions or change prescriptions.",
};

const suggestedQuestions = [
  "What questions should I ask my physician about my latest readings?",
  "Explain a Complete Blood Count (CBC) test in simple terms",
];

export default function AiSaathi() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [prompt, setPrompt] = useState("");
  const [includeHealthContext, setIncludeHealthContext] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = prompt.trim();

    if (!text || isSending) {
      return;
    }

    const nextMessages = [...messages, { role: "user" as const, text }];
    setMessages(nextMessages);
    setPrompt("");
    setError("");
    setIsSending(true);

    try {
      const response = await fetch("/api/patient/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(1).slice(-8),
          includeHealthContext,
        }),
      });

      if (!response.ok) {
        let message = "AI Saathi couldn't reply. Check its configuration and try again.";
        try {
          const body: unknown = await response.json();
          if (
            typeof body === "object" &&
            body !== null &&
            "error" in body &&
            typeof body.error === "string"
          ) {
            message = body.error;
          }
        } catch {
          setError(message);
          return;
        }
        setError(message);
        return;
      }

      const body: { reply: string } = await response.json();
      setMessages((currentMessages) => [
        ...currentMessages,
        { role: "assistant", text: body.reply },
      ]);
    } catch {
      setError("Communication failed. Please verify your internet connection.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      {isOpen && (
        <section
          role="dialog"
          aria-label="AI Saathi assistant"
          aria-modal="false"
          className="fixed inset-x-3 bottom-20 z-40 flex max-h-[min(76dvh,42rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[min(26rem,calc(100vw-2rem))]"
        >
          <header className="flex items-center justify-between gap-3 bg-[#B4232F] px-4 py-3 text-white sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <Sparkles aria-hidden="true" className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="font-bold text-sm">AI Saathi Assistant</h2>
                <p className="truncate text-xs text-white/80">
                  Health information assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Saathi"
              className="rounded-full p-2 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </header>

          <div
            aria-live="polite"
            className="min-h-32 flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 text-xs"
          >
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-3 leading-relaxed ${
                  message.role === "user"
                    ? "ml-auto rounded-br-md bg-[#B4232F] text-white"
                    : "mr-auto rounded-bl-md border border-slate-200 bg-white text-slate-800"
                }`}
              >
                {message.text}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-col items-start gap-2 pt-1">
                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => setPrompt(question)}
                    className="max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs leading-5 text-slate-600 transition hover:border-[#B4232F] hover:text-[#B4232F]"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {isSending && (
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin text-[#B4232F]" />
                Preparing a response...
              </p>
            )}
          </div>

          <form onSubmit={sendMessage} className="space-y-3 border-t border-slate-200 p-3 sm:p-4">
            <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-4 text-slate-500">
              <input
                type="checkbox"
                checked={includeHealthContext}
                onChange={(event) => setIncludeHealthContext(event.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#B4232F]"
              />
              <span>
                Send this message to Google Gemini. Include my health records with it (optional).
              </span>
            </label>

            <div className="flex items-end gap-2">
              <label className="sr-only" htmlFor="ai-saathi-prompt">
                Ask AI Saathi a health question
              </label>
              <textarea
                id="ai-saathi-prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value.slice(0, 2000))}
                placeholder="Ask a medical term or reading question..."
                rows={2}
                maxLength={2000}
                disabled={isSending}
                className="min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#B4232F] focus:ring-2 focus:ring-[#B4232F]/15 disabled:bg-slate-100"
              />
              <button
                type="submit"
                disabled={isSending || !prompt.trim()}
                aria-label="Send query"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B4232F] text-white transition hover:bg-[#941B25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B4232F] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#B4232F]">
                {error}
              </p>
            )}
            <p className="text-[10px] leading-3 text-slate-400">
              Informational tool only. In medical emergency situations in India, dial 112 or 108 immediately.
            </p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close AI Saathi" : "Open AI Saathi"}
        className="fixed bottom-4 right-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#B4232F] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#B4232F]/30 transition hover:bg-[#941B25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B4232F] sm:bottom-6 sm:right-6"
      >
        {isOpen ? (
          <ChevronDown aria-hidden="true" className="h-4 w-4" />
        ) : (
          <Bot aria-hidden="true" className="h-4 w-4" />
        )}
        <span>AI Saathi</span>
      </button>
    </>
  );
}
