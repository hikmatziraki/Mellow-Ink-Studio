"use client";

import { useState } from "react";
import { track } from "@/lib/track";

export function SubscribeForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent || state === "sending") return;
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("error");
        setMessage(json.error || "Something went wrong. Please try again.");
        return;
      }
      setState("ok");
      setMessage("You're in. The next free page lands in your inbox.");
      track({ type: "subscribe" });
    } catch {
      setState("error");
      setMessage("Network hiccup. Please try again.");
    }
  }

  if (state === "ok") {
    return (
      <p className="rounded-lg border border-ink/12 bg-blush/40 px-4 py-3 text-sm" role="status">
        ✓ {message}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className={compact ? "" : "max-w-md"}>
      <label htmlFor="email" className="block font-heading text-[11px] tracking-[0.18em] text-ink/50 uppercase">
        One quiet email a month
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-h-11 flex-1 rounded-full border border-ink/20 bg-paper px-4 text-[15px] placeholder:text-ink/30 focus:border-red focus:outline-none"
        />
        <button
          type="submit"
          disabled={!consent || state === "sending"}
          className="min-h-11 rounded-full bg-ink px-5 font-heading text-[12px] tracking-[0.1em] text-paper uppercase disabled:opacity-40"
        >
          {state === "sending" ? "Sending…" : "Join"}
        </button>
      </div>

      <label className="mt-3 flex cursor-pointer items-start gap-2 text-[12px] leading-relaxed text-ink/60">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#9E0B0F]"
        />
        <span>
          Yes, send me the monthly freebie. I can unsubscribe any time. See the{" "}
          <a href="/privacy" className="ink-link text-ink">
            privacy page
          </a>
          .
        </span>
      </label>

      {state === "error" && (
        <p className="mt-2 text-[12px] text-red" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
