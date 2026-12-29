"use client";

import { useActionState } from "react";
import { changePassword, type PasswordResult } from "@/app/admin/actions";

const EMPTY: PasswordResult = { ok: false, message: "" };

export function PasswordForm() {
  const [result, action, pending] = useActionState(changePassword, EMPTY);

  return (
    <form action={action} className="max-w-sm space-y-3">
      <div>
        <label htmlFor="current" className="block font-heading text-[12px] tracking-[0.04em] text-ink/65">
          Current password
        </label>
        <input
          id="current"
          name="current"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1.5 min-h-11 w-full rounded-[var(--radius-block)] border border-[color:var(--line)] bg-card px-3.5 text-[15px] focus:border-red focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="next" className="block font-heading text-[12px] tracking-[0.04em] text-ink/65">
          New password (at least 8 characters)
        </label>
        <input
          id="next"
          name="next"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="mt-1.5 min-h-11 w-full rounded-[var(--radius-block)] border border-[color:var(--line)] bg-card px-3.5 text-[15px] focus:border-red focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="again" className="block font-heading text-[12px] tracking-[0.04em] text-ink/65">
          The new password again
        </label>
        <input
          id="again"
          name="again"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="mt-1.5 min-h-11 w-full rounded-[var(--radius-block)] border border-[color:var(--line)] bg-card px-3.5 text-[15px] focus:border-red focus:outline-none"
        />
      </div>
      {result.message && (
        <p className={`text-[12px] ${result.ok ? "text-ink/75" : "text-red"}`} role="status">
          {result.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-ink w-full disabled:opacity-50"
      >
        {pending ? "Changing…" : "Change password"}
      </button>
    </form>
  );
}
