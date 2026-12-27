import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminNav, Notice, Panel, Shell } from "@/components/admin/ui";
import { kabulMoment } from "@/lib/admin-stats";
import { deleteSubscriber } from "../actions";

export const metadata: Metadata = {
  title: "مشترکین",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Subscriber = {
  id: string;
  email: string;
  consent: boolean;
  source: string | null;
  created_at: string;
};

export default async function SubscribersPage() {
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

  const sb = await supabaseAuth();
  const { data, error } = await sb!
    .from("subscribers")
    .select("id,email,consent,source,created_at")
    .order("created_at", { ascending: false })
    .limit(1000);

  const list = (data ?? []) as Subscriber[];

  return (
    <Shell wide>
      <p className="font-heading text-[11px] tracking-[0.22em] text-red">فهرست ایمیل</p>
      <h1 className="mt-1 font-heading text-[24px]">مشترکین</h1>
      <p className="mt-1 text-[12.5px] text-ink/65">
        {list.length} نفر. زمان‌ها به وقت کابل است. فقط کسانی که خودشان اجازه داده‌اند اینجا هستند.
      </p>

      <AdminNav active="/admin/subscribers" />

      {error && (
        <div className="mt-5">
          <Notice>فهرست خوانده نشد: {error.message}</Notice>
        </div>
      )}

      <Panel
        title="خروجی"
        hint="فایل CSV را می‌توانید در اکسل یا گوگل‌شیت باز کنید. یک ستون ایمیل، یک ستون زمان، یک ستون منبع."
      >
        <Link
          href="/admin/export/subscribers"
          className="inline-flex min-h-10 items-center rounded-full bg-ink px-5 font-heading text-[11px] text-paper"
        >
          گرفتن فایل CSV
        </Link>
      </Panel>

      <Panel title="فهرست" hint="اگر کسی خواست از فهرست بیرون برود، همین‌جا حذفش کنید.">
        {list.length === 0 ? (
          <p className="text-[13px] text-ink/70">هنوز هیچ‌کس ثبت نشده است.</p>
        ) : (
          <ul className="divide-y divide-ink/8">
            {list.map((sub) => (
              <li key={sub.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p dir="ltr" className="truncate text-left text-[13px]">
                    {sub.email}
                  </p>
                  <p className="text-[10.5px] text-ink/60">
                    {kabulMoment(sub.created_at)}
                    {sub.source ? ` · ${sub.source}` : ""}
                  </p>
                </div>
                <form action={deleteSubscriber}>
                  <input type="hidden" name="id" value={sub.id} />
                  <button className="min-h-8 rounded-full border border-red/30 px-2.5 text-[10.5px] text-red">
                    حذف
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </Shell>
  );
}
