"use client";

import { useId, useState } from "react";

/**
 * One line of copy, ready to take away.
 *
 * A button for the clipboard and a plain text box for phones, because a phone
 * that refuses the clipboard should still be able to select the text.
 */
export function CopyField({
  label,
  value,
  rows = 2,
  mono = false,
}: {
  label: string;
  value: string;
  rows?: number;
  mono?: boolean;
}) {
  const id = useId();
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
      setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="mt-3 first:mt-0">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-heading text-[12px] tracking-[0.04em] text-ink/65">
          {label}
        </label>
        <button
          type="button"
          onClick={copy}
          className="min-h-8 rounded-full border border-[color:var(--line)] bg-card px-3 font-heading text-[11.5px] text-ink/75"
        >
          {state === "done" ? "Copied" : state === "failed" ? "Select it by hand" : "Copy"}
        </button>
      </div>
      <textarea
        id={id}
        readOnly
        rows={rows}
        value={value}
        dir={mono ? "ltr" : undefined}
        onFocus={(event) => event.currentTarget.select()}
        className={`mt-1.5 w-full resize-y rounded-[var(--radius-block)] border border-[color:var(--line)] bg-card px-3.5 py-2.5 text-[13.5px] leading-relaxed focus:border-red focus:outline-none ${
          mono ? "text-left [font-family:ui-monospace,monospace]" : ""
        }`}
      />
      <p className="mt-1 text-[11px] text-ink/45">{value.length} characters</p>
    </div>
  );
}
