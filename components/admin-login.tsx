"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";

export function AdminLogin() {
  const [error, action, pending] = useActionState(signIn, null);

  return (
    <form action={action} className="max-w-sm space-y-3">
      <div>
        <label htmlFor="email" className="block font-heading text-[12px] tracking-[0.04em] text-ink/65">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1.5 min-h-11 w-full rounded-[var(--radius-block)] border border-[color:var(--line)] bg-card px-3.5 text-[15px] focus:border-red focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="block font-heading text-[12px] tracking-[0.04em] text-ink/65">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1.5 min-h-11 w-full rounded-[var(--radius-block)] border border-[color:var(--line)] bg-card px-3.5 text-[15px] focus:border-red focus:outline-none"
        />
      </div>
      {error && (
        <p className="text-[12.5px] text-red" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-ink w-full disabled:opacity-50"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
