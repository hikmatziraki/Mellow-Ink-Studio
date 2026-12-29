"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { HeartMark } from "./marks";

/**
 * An email slip, not a pop-up: consent first, plain words, and a real
 * unsubscribe promise. It posts to a server route — never straight to the DB.
 */
export function SignupSlip({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent || state === "sending") return;
    if (honeypot) return; // bots fill hidden fields
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, consent, website: honeypot }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("error");
        setMessage(json.error || "That didn't go through. Try once more?");
        return;
      }
      setState("ok");
      track({ type: "signup" });
    } catch {
      setState("error");
      setMessage("Network hiccup. Try once more?");
    }
  }

  if (state === "ok") {
    return (
      <div className="flex items-start gap-3" role="status">
        <HeartMark className="mt-0.5 h-5 w-5 shrink-0 text-red" />
        <p className="type-note text-ink/75">
          You&apos;re on the list. The next page goes out on the first of the month, and you can
          leave from any email.
        </p>
      </div>
    );
  }

  if (compact) {
    return (
      <form onSubmit={onSubmit} className="w-full">
        <div className="flex flex-wrap items-end gap-2 sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <label htmlFor="signup-email" className="sr-only">
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              required
              inputMode="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-11 w-full border-0 border-b border-rose bg-transparent px-0 text-[16px] text-ink placeholder:text-ink/70 focus:border-red focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!consent || state === "sending"}
            className="btn btn-red shrink-0 disabled:opacity-40"
          >
            {state === "sending" ? "Sending…" : "Join"}
          </button>
        </div>

        <div className="absolute left-[-9999px]" aria-hidden>
          <label htmlFor="signup-website">Website</label>
          <input
            id="signup-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <label className="mt-2.5 flex cursor-pointer items-start gap-2 text-[0.84rem] leading-relaxed text-ink/85">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#9E0B0F]"
          />
          <span>
            Yes, send the monthly page. Unsubscribe any time.{" "}
            <a href="/privacy" className="ink-link text-ink">
              Privacy
            </a>
          </span>
        </label>

        {state === "error" && (
          <p className="mt-2 text-[0.78rem] text-red" role="alert">
            {message}
          </p>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <label htmlFor="signup-email" className="type-label">
        Email address
      </label>

      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="signup-email"
          type="email"
          required
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-h-11 flex-1 rounded-full border border-[color:var(--line)] bg-card px-5 text-[16px] text-ink placeholder:text-ink/55 focus:border-red focus:outline-none"
        />
        <button type="submit" disabled={!consent || state === "sending"} className="btn btn-red disabled:opacity-40">
          {state === "sending" ? "Sending…" : "Join"}
        </button>
      </div>

      {/* honeypot — hidden from people, irresistible to bots */}
      <div className="absolute left-[-9999px]" aria-hidden>
        <label htmlFor="signup-website">Website</label>
        <input
          id="signup-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <label className="mt-3 flex cursor-pointer items-start gap-2 text-[0.82rem] leading-relaxed text-ink/70">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#9E0B0F]"
        />
        <span>
          Yes, send me the monthly page. I can unsubscribe any time. Details in the{" "}
          <a href="/privacy" className="ink-link text-ink">
            privacy note
          </a>
          .
        </span>
      </label>

      {state === "error" && (
        <p className="mt-2 text-[0.78rem] text-red" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
