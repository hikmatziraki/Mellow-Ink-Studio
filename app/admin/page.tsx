import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminLogin } from "@/components/admin-login";
import { isSupabaseConfigured } from "@/lib/supabase-browser";
import { UploadField } from "@/components/admin/upload-field";
import {
  AdminNav,
  Checkbox,
  Field,
  ItemList,
  Notice,
  Panel,
  Select,
  Shell,
  Stat,
} from "@/components/admin/ui";
import {
  dailySeries,
  kabulDay,
  kabulMoment,
  pageRows,
  peak,
  totals,
} from "@/lib/admin-stats";
import {
  signOut,
  saveImage,
  toggleImage,
  deleteImage,
  savePick,
  togglePick,
  deletePick,
} from "./actions";
import type { Pick } from "@/lib/database.types";
import type { ArtworkImage } from "@/lib/studio";

export const metadata: Metadata = {
  title: "پنل استودیو",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const STUDY_LABELS: Record<string, string> = {
  calendar: "تقویم / برنامه",
  tracker: "ردیاب عادت",
  wallpaper: "والپیپر",
  print: "چاپ هنری",
  sticker: "برگه استیکر",
};

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <Shell>
        <Notice>
          Supabase وصل نیست. <code>NEXT_PUBLIC_SUPABASE_URL</code> و{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> را در <code>.env.local</code> بگذارید و سرور
          را دوباره راه بیندازید.
        </Notice>
      </Shell>
    );
  }

  const user = await currentAdmin();
  if (!user) {
    return (
      <Shell>
        <p className="font-heading text-[11px] tracking-[0.22em] text-red">بخش خصوصی</p>
        <h1 className="mt-2 font-heading text-[26px]">پنل استودیو</h1>
        <p className="mt-2 text-[13.5px] text-ink/70">فقط صاحب استودیو می‌تواند وارد شود.</p>
        <AdminLogin />
      </Shell>
    );
  }

  const sb = await supabaseAuth();
  const [{ data: images }, { data: picks }, { data: events }] = await Promise.all([
    sb!.from("images").select("*").order("position", { ascending: true }),
    sb!.from("picks").select("*").order("sort_order", { ascending: true }),
    sb!.from("events").select("type,slug,created_at").order("created_at", { ascending: false }).limit(5000),
  ]);

  const rows = (events ?? []) as { type: string; slug: string | null; created_at: string }[];
  const now = new Date();
  const today = kabulDay(now);
  const last14 = dailySeries(rows, 14, now);
  const last7 = last14.slice(-7);
  const sum = totals(rows);
  const todayBucket = last14.find((day) => day.key === today);
  const top = pageRows(rows).slice(0, 8);
  // A page view is recorded by path, a download by piece. Only a piece has a Pin Kit.
  const pieceSlugs = new Set(((images ?? []) as ArtworkImage[]).map((item) => item.slug));
  const ceiling = peak(last14);
  const lastEvent = rows[0]?.created_at ?? null;

  return (
    <Shell wide>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-heading text-[11px] tracking-[0.22em] text-red">وارد شده‌اید</p>
          <h1 className="mt-1 font-heading text-[26px]">پنل استودیو</h1>
          <p className="text-[13px] text-ink/70">{user.email}</p>
        </div>
        <form action={signOut}>
          <button className="min-h-10 rounded-full border border-ink/20 px-4 font-heading text-[11px] tracking-[0.12em]">
            خروج
          </button>
        </form>
      </div>

      <AdminNav active="/admin" />

      {/* ── آمار، به وقت کابل ─────────────────────────────────────────── */}
      <section className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-[11px] tracking-[0.2em] text-ink/70">
            آمار به وقت کابل
          </h2>
          <p className="text-[10.5px] text-ink/60">
            امروز {today}
            {lastEvent ? `، آخرین رویداد ${kabulMoment(lastEvent)}` : ""}
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="بازدید صفحه" value={sum.views} />
          <Stat label="دانلود" value={sum.downloads} />
          <Stat label="کلیک بیرونی" value={sum.clicks} />
          <Stat label="امروز" value={todayBucket ? todayBucket.views + todayBucket.downloads : 0} note="بازدید و دانلود" />
        </div>

        <div className="mt-4 rounded-lg border border-ink/12 p-3">
          <div className="flex items-end justify-between gap-1">
            {last14.map((day) => {
              const height = Math.max(2, Math.round(((day.views + day.downloads + day.clicks + day.signups) / ceiling) * 64));
              return (
                <div key={day.key} className="flex flex-1 flex-col items-center gap-1">
                  <span
                    className={`w-full rounded-sm ${day.key === today ? "bg-red" : "bg-ink/25"}`}
                    style={{ height }}
                    title={`${day.label}: ${day.views} بازدید، ${day.downloads} دانلود، ${day.clicks} کلیک`}
                  />
                  <span className="text-[8px] text-ink/45">{day.key.slice(-2)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] text-ink/55">۱۴ روز آخر. امروز سرخ است.</p>
        </div>

        <table className="mt-4 w-full text-right text-[12.5px]">
          <thead>
            <tr className="border-b border-ink/12 text-ink/70">
              <th className="py-1.5 font-normal">روز</th>
              <th className="py-1.5 font-normal">بازدید</th>
              <th className="py-1.5 font-normal">دانلود</th>
              <th className="py-1.5 font-normal">کلیک</th>
              <th className="py-1.5 font-normal">مشترک</th>
            </tr>
          </thead>
          <tbody>
            {[...last7].reverse().map((day) => (
              <tr key={day.key} className="border-b border-ink/6">
                <td className="py-1.5">{day.label}</td>
                <td className="py-1.5 tabular-nums">{day.views}</td>
                <td className="py-1.5 tabular-nums">{day.downloads}</td>
                <td className="py-1.5 tabular-nums">{day.clicks}</td>
                <td className="py-1.5 tabular-nums">{day.signups}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {top.length > 0 && (
          <table className="mt-5 w-full text-right text-[12.5px]">
            <thead>
              <tr className="border-b border-ink/12 text-ink/70">
                <th className="py-1.5 font-normal">صفحه</th>
                <th className="py-1.5 font-normal">بازدید</th>
                <th className="py-1.5 font-normal">دانلود</th>
                <th className="py-1.5 font-normal">کلیک</th>
              </tr>
            </thead>
            <tbody>
              {top.map((row) => (
                <tr key={row.slug} className="border-b border-ink/6">
                  <td className="py-1.5">
                    {pieceSlugs.has(row.slug) ? (
                      <Link href={`/admin/pins/${row.slug}`} className="underline decoration-ink/20">
                        {row.slug}
                      </Link>
                    ) : (
                      row.slug
                    )}
                  </td>
                  <td className="py-1.5 tabular-nums">{row.views}</td>
                  <td className="py-1.5 tabular-nums">{row.downloads}</td>
                  <td className="py-1.5 tabular-nums">{row.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* ── صفحه‌ها ───────────────────────────────────────────────────── */}
      <Panel
        title="صفحه‌ها"
        hint="هر صفحه‌ی رایگان یک ردیف در جدول images است. فایل را از گوشی مستقیم در فضای ذخیره‌سازی بگذارید یا مسیر فایل داخل سایت را بنویسید. اگر فایل خالی بماند، دکمه‌ی دانلود روی سایت نمی‌آید."
      >
        <ItemList
          items={(images ?? []) as ArtworkImage[]}
          toggle={toggleImage}
          remove={deleteImage}
          action={saveImage}
          labelOf={(f) => `${f.title} · ${STUDY_LABELS[f.study] ?? f.study}`}
          extra={(f) => (
            <>
              <Link
                href={`/admin/pins/${f.slug}`}
                className="min-h-8 rounded-full border border-ink/20 px-2.5 text-[10.5px] leading-8"
              >
                کیت پین
              </Link>
              <Link
                href={`/p/${f.slug}`}
                className="min-h-8 rounded-full border border-ink/20 px-2.5 text-[10.5px] leading-8"
              >
                دیدن روی سایت
              </Link>
            </>
          )}
          renderFields={(f) => (
            <>
              <Field label="عنوان" name="title" defaultValue={f?.title} required />
              <Field
                label="نشانی صفحه (انگلیسی)"
                name="slug"
                defaultValue={f?.slug}
                placeholder="january-2027"
                required
              />
              <Field
                label="توضیح یک‌خطی"
                name="description"
                defaultValue={f?.description ?? ""}
                textarea
              />
              <Field
                label="متن جایگزین تصویر (برای دسترس‌پذیری)"
                name="alt_text"
                defaultValue={f?.alt_text ?? ""}
              />
              <Select
                label="نوع طرح"
                name="study"
                defaultValue={f?.study ?? "calendar"}
                options={Object.keys(STUDY_LABELS)}
                render={(o) => STUDY_LABELS[o] ?? o}
              />
              <Field
                label="ترتیب"
                name="position"
                type="number"
                defaultValue={String(f?.position ?? 0)}
              />
              <Field
                label="مسیر پیش‌نمایش"
                name="preview_path"
                defaultValue={f?.preview_path ?? ""}
                placeholder="/previews/january-2027.png"
              />
              <UploadField
                label="یا تصویر پیش‌نمایش را از گوشی بفرستید"
                folder="previews"
                targetName="preview_upload_path"
                accept="image/*"
                defaultValue={f?.preview_path ?? ""}
                hint="PNG، JPG یا WebP، تا ۲۵ مگابایت. مستقیم به فضای ذخیره‌سازی می‌رود."
              />
              <Field
                label="مسیر فایل دانلود"
                name="download_path"
                defaultValue={f?.download_path ?? ""}
                placeholder="/files/january-2027.pdf"
              />
              <UploadField
                label="یا فایل دانلود را از گوشی بفرستید"
                folder="files"
                targetName="download_upload_path"
                defaultValue={f?.download_path ?? ""}
                hint="PDF یا PNG، تا ۲۵ مگابایت. مستقیم به فضای ذخیره‌سازی می‌رود."
              />
            </>
          )}
        />
      </Panel>

      {/* ── پیشنهادها ────────────────────────────────────────────────── */}
      <Panel
        title="پیشنهادها"
        hint="فقط لینک مستقیم فروشگاه. اگر لینک آمازون است، تیک بزنید تا متن افشاگری کنارش بیاید."
      >
        <ItemList
          items={(picks ?? []) as Pick[]}
          toggle={togglePick}
          remove={deletePick}
          action={savePick}
          labelOf={(k) => `${k.title} · ${k.category}`}
          renderFields={(k) => (
            <>
              <Field label="عنوان" name="title" defaultValue={k?.title} required />
              <Field label="نشانی صفحه" name="slug" defaultValue={k?.slug} required />
              <Field
                label="ترتیب"
                name="sort_order"
                type="number"
                defaultValue={String(k?.sort_order ?? 0)}
              />
              <Field label="نام فروشگاه" name="store" defaultValue={k?.store ?? ""} />
              <Select
                label="دسته"
                name="category"
                defaultValue={k?.category ?? "other"}
                options={["planner", "frame", "supply", "other"]}
                render={(o) => o}
              />
              <Field label="لینک فروشگاه (https)" name="url" defaultValue={k?.url} required />
              <Field label="توضیح شما" name="note" defaultValue={k?.note} textarea required />
              <Checkbox label="لینک آمازون است" name="is_amazon" defaultChecked={k?.is_amazon} />
              <UploadField
                label="تصویر (اختیاری)"
                folder="picks"
                targetName="pick_upload_path"
                accept="image/*"
                defaultValue={k?.image_path ?? ""}
              />
            </>
          )}
        />
      </Panel>
    </Shell>
  );
}
