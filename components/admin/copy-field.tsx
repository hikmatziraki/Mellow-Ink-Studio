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
    <div className="mt-3">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-heading text-[11px] tracking-[0.06em] text-ink/70">
          {label}
        </label>
        <button
          type="button"
          onClick={copy}
          className="min-h-8 rounded-full border border-ink/20 px-2.5 text-[10.5px]"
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
        className={`mt-1 w-full resize-y rounded-lg border border-ink/15 bg-paper px-3 py-2 text-[13px] leading-relaxed focus:border-red focus:outline-none ${
          mono ? "text-left [font-family:ui-monospace,monospace]" : ""
        }`}
      />
      <p className="text-[10px] text-ink/50">{value.length} characters</p>
    </div>
  );
}
