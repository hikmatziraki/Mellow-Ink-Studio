"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";

export function AdminLogin() {
  const [error, action, pending] = useActionState(signIn, null);

  return (
    <form action={action} className="mt-6 max-w-sm space-y-3">
      <div>
        <label htmlFor="email" className="block font-heading text-[11px] tracking-[0.16em] text-ink/55 uppercase">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1 min-h-11 w-full rounded-lg border border-ink/20 bg-paper px-3 text-[15px] focus:border-red focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="block font-heading text-[11px] tracking-[0.16em] text-ink/55 uppercase">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1 min-h-11 w-full rounded-lg border border-ink/20 bg-paper px-3 text-[15px] focus:border-red focus:outline-none"
        />
      </div>
      {error && (
        <p className="text-[12px] text-red" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 w-full rounded-full bg-ink font-heading text-[12px] tracking-[0.12em] text-paper uppercase disabled:opacity-50"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
