"use client";

import { useEffect, useState } from "react";

/**
 * Take the page with you.
 *
 * On a phone the share sheet is the honest way to send a link: it lists
 * WhatsApp, Telegram, Messages, whatever the person actually uses. On a desk
 * where there is no share sheet, the same button copies the address instead.
 */
/** The tag that tells the panel a visit arrived through a shared link. */
function tagged(url: string) {
  const shape = new URL(url);
  shape.searchParams.set("utm_source", "share");
  shape.searchParams.set("utm_medium", "link");
  return shape.toString();
}

export function ShareRow({ url, title }: { url: string; title: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed" | "shared">("idle");
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  function settle(next: "copied" | "failed" | "shared") {
    setState(next);
    window.setTimeout(() => setState("idle"), 2600);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      settle("copied");
    } catch {
      settle("failed");
    }
  }

  async function share() {
    if (!canShare) {
      await copy();
      return;
    }
    try {
      await navigator.share({ title, url: tagged(url) });
      settle("shared");
    } catch {
      /* the person closed the share sheet: nothing to report */
    }
  }

  const message =
    state === "copied"
      ? "Link copied. Paste it wherever you like."
      : state === "shared"
        ? "Sent."
        : state === "failed"
          ? "The browser said no. The address is in the bar above, ready to select."
          : "";

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className="min-h-11 rounded-full border border-[color:var(--line)] bg-card px-5 font-heading text-[12.5px] tracking-[0.06em] transition-colors hover:border-ink/40"
        >
          Copy link
        </button>
        {canShare && (
          <button
            type="button"
            onClick={share}
            className="min-h-11 rounded-full border border-[color:var(--line)] bg-card px-5 font-heading text-[12.5px] tracking-[0.06em] transition-colors hover:border-ink/40"
          >
            Share
          </button>
        )}
      </div>

      <p aria-live="polite" className="mt-2.5 min-h-4 text-[12.5px] text-ink/70">
        {message}
      </p>
      <p className="mt-1 text-[12px] leading-relaxed text-ink/55">
        Links sent with Share carry a small tag, so the visit shows up in the studio numbers.
      </p>
    </div>
  );
}
