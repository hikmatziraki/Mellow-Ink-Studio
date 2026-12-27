import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin } from "@/lib/supabase-auth";
import { AdminNav, Notice, Panel, Shell } from "@/components/admin/ui";
import { PasswordForm } from "@/components/admin/password-form";

export const metadata: Metadata = {
  title: "Password",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PasswordPage() {
  const user = await currentAdmin();
  if (!user) {
    return (
      <Shell>
        <Notice>
          Sign in to see this page.{" "}
          <Link href="/admin" className="underline decoration-ink/30">
            Go to the panel
          </Link>
        </Notice>
      </Shell>
    );
  }

  return (
    <Shell>
      <p className="font-heading text-[11px] tracking-[0.22em] text-red">Your account</p>
      <h1 className="mt-1 font-heading text-[24px]">Password</h1>
      <p className="mt-1 text-[12.5px] text-ink/65">{user.email}</p>

      <AdminNav active="/admin/password" />

      <Panel
        title="A new password"
        hint="The current one is asked for first, so a phone left on a table cannot be used to change the lock."
      >
        <PasswordForm />
      </Panel>

      <p className="mt-8 text-[11.5px] leading-relaxed text-ink/60">
        If the password is lost, the email way is not connected yet. Send a message and a new one can
        be set from the database.
      </p>
    </Shell>
  );
}
