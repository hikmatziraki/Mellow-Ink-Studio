import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin } from "@/lib/supabase-auth";
import { AdminNav, Notice, Panel, Shell } from "@/components/admin/ui";
import { PasswordForm } from "@/components/admin/password-form";

export const metadata: Metadata = {
  title: "گذرواژه",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PasswordPage() {
  const user = await currentAdmin();
  if (!user) {
    return (
      <Shell>
        <Notice>
          برای دیدن این صفحه باید وارد شوید.{" "}
          <Link href="/admin" className="underline decoration-ink/30">
            رفتن به پنل
          </Link>
        </Notice>
      </Shell>
    );
  }

  return (
    <Shell>
      <p className="font-heading text-[11px] tracking-[0.22em] text-red">حساب شما</p>
      <h1 className="mt-1 font-heading text-[24px]">گذرواژه</h1>
      <p className="mt-1 text-[12.5px] text-ink/65">{user.email}</p>

      <AdminNav active="/admin/password" />

      <Panel
        title="گذرواژه‌ی نو"
        hint="گذرواژه‌ی فعلی را می‌پرسیم تا کسی که گوشی شما را برداشته نتواند قفل را عوض کند."
      >
        <PasswordForm />
      </Panel>

      <p className="mt-8 text-[11.5px] leading-relaxed text-ink/60">
        اگر گذرواژه را از دست دادید، راه ایمیل هنوز وصل نیست. یک پیام بدهید تا از پایگاه داده برایتان
        گذرواژه‌ی نو بگذارم.
      </p>
    </Shell>
  );
}
