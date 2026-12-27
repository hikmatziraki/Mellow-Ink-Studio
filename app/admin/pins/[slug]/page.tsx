import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminNav, Notice, Panel, Shell } from "@/components/admin/ui";
import { CopyField } from "@/components/admin/copy-field";
import { pinKit } from "@/lib/pin-kit";
import { publicAssetUrl } from "@/lib/studio";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "کیت پین",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export default async function PinKitPage({ params }: Params) {
  const user = await currentAdmin();
  if (!user) {
    return (
      <Shell>
        <Notice>
          برای دیدن کیت پین باید وارد شوید.{" "}
          <Link href="/admin" className="underline decoration-ink/30">
            رفتن به پنل
          </Link>
        </Notice>
      </Shell>
    );
  }

  const { slug } = await params;
  const sb = await supabaseAuth();
  const { data } = await sb!
    .from("images")
    .select("slug,title,description,alt_text,preview_path,study,is_published")
    .eq("slug", slug)
    .maybeSingle();

  if (!data) notFound();

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mellowink.vercel.app").replace(/\/$/, "");
  const preview = publicAssetUrl(data.preview_path);
  const kit = pinKit({
    title: data.title,
    description: data.description,
    altText: data.alt_text,
    slug: data.slug,
    study: data.study ?? "print",
    siteUrl,
    imageUrl: preview ? `${siteUrl}${preview}` : null,
  });

  const everything = [kit.title, "", kit.description, "", kit.hashtags, "", kit.link].join("\n");

  return (
    <Shell wide>
      <p className="font-heading text-[11px] tracking-[0.22em] text-red">کیت پین</p>
      <h1 className="mt-1 font-heading text-[24px]">{data.title}</h1>
      <p className="mt-1 text-[12.5px] text-ink/65">
        هر چیزی که برای یک پین لازم است، آماده‌ی کپی. هیچ خط تیره‌ای در متن نیست.
      </p>

      <AdminNav active="" />

      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,180px)_1fr]">
        <div>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={kit.alt} className="w-full rounded-lg border border-ink/10" />
          ) : (
            <p className="rounded-lg border border-ink/15 p-3 text-[11.5px] text-ink/60">
              پیش‌نمایشی برای این صفحه نیست.
            </p>
          )}
          <p className="mt-2 text-[10.5px] leading-relaxed text-ink/60">{kit.note}</p>
        </div>

        <div className="min-w-0">
          <CopyField label="عنوان پین" value={kit.title} rows={2} />
          <CopyField label="توضیح پین" value={kit.description} rows={4} />
          <CopyField label="هشتگ‌ها" value={kit.hashtags} rows={2} />
          <CopyField label="متن جایگزین تصویر" value={kit.alt} rows={3} />
          <CopyField label="لینک مقصد" value={kit.link} rows={1} mono />
          <CopyField label="لینک تصویر" value={kit.imageLink} rows={1} mono />
          <CopyField label="همه در یک جا" value={everything} rows={6} />
        </div>
      </div>

      <Panel title="تخته و ترتیب کار" hint="یک نام برای تخته، تا پین‌ها یک‌جا بنشینند.">
        <p className="text-[13px]">{kit.board}</p>
        <ol className="mt-2 list-decimal space-y-1 pr-5 text-[12.5px] leading-relaxed text-ink/75">
          <li>تصویر بالا را ذخیره کنید یا از لینک تصویر استفاده کنید.</li>
          <li>عنوان، توضیح و هشتگ‌ها را جدا کپی کنید.</li>
          <li>لینک مقصد را در پین بگذارید تا به صفحه‌ی {data.title} برود.</li>
          <li>هفته‌ای دو پین کافی است. بیشتر از این، اسپم به نظر می‌رسد.</li>
        </ol>
      </Panel>

      <p className="mt-8 text-[11.5px] text-ink/60">
        نشانی سایت در متن: {SITE.name} ·{" "}
        <Link href="/admin" className="underline decoration-ink/30">
          برگشت به پنل
        </Link>{" "}
        ·{" "}
        <Link href={`/p/${data.slug}`} className="underline decoration-ink/30">
          دیدن صفحه روی سایت
        </Link>
      </p>
    </Shell>
  );
}
