"use client";

import { useActionState } from "react";
import { IDLE, type ActionResult } from "./form-state";

/**
 * One form shape for the whole panel.
 *
 * It keeps the answer from the server beside the button that asked, so a
 * refused write reads as a sentence in place instead of replacing the panel
 * with an error page.
 */
export function AdminForm({
  action,
  submit,
  pendingLabel = "Saving…",
  children,
  hidden,
  variant = "red",
  bar = "stack",
  className = "",
  confirm,
}: {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  submit: string;
  pendingLabel?: string;
  children?: React.ReactNode;
  hidden?: Record<string, string>;
  variant?: "red" | "ink" | "quiet" | "danger";
  bar?: "stack" | "inline";
  className?: string;
  confirm?: string;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE);

  const button =
    variant === "red"
      ? "btn btn-red min-h-11"
      : variant === "ink"
        ? "btn btn-ink min-h-11"
        : variant === "danger"
          ? "inline-flex min-h-9 items-center rounded-full border border-red/30 px-3.5 font-heading text-[12px] text-red transition-colors hover:bg-blush/40"
          : "inline-flex min-h-9 items-center rounded-full border border-[color:var(--line)] bg-card px-3.5 font-heading text-[12px] text-ink/80 transition-colors hover:border-ink/30";

  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      {hidden &&
        Object.entries(hidden).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}

      {children}

      <div
        className={
          bar === "inline"
            ? "flex flex-wrap items-center gap-x-3 gap-y-1"
            : className.includes("grid")
              ? "mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2"
              : "mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"
        }
      >
        <button type="submit" disabled={pending} className={`${button} disabled:opacity-50`}>
          {pending ? pendingLabel : submit}
        </button>

        {state.message && (
          <p
            role="status"
            className={`text-[12.5px] leading-relaxed ${state.ok ? "text-ink/65" : "text-red"}`}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
