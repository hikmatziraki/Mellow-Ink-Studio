import type { Metadata } from "next";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminLogin } from "@/components/admin-login";
import { isSupabaseConfigured } from "@/lib/supabase-browser";
import {
  signOut,
  saveImage,
  toggleImage,
  deleteImage,
  savePick,
  togglePick,
  deletePick,
} from "./actions";
import type { EventRow, Pick } from "@/lib/database.types";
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
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> را در <code>.env.local</code> بگذارید و
          سرور را دوباره راه بیندازید.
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
        <p className="mt-2 text-[13.5px] text-ink/70">فقط صاحب استودیو میتواند وارد شود.</p>
        <AdminLogin />
      </Shell>
    );
  }

  const sb = await supabaseAuth();
  const [{ data: images }, { data: picks }, { data: events }] = await Promise.all([
    sb!.from("images").select("*").order("position", { ascending: true }),
    sb!.from("picks").select("*").order("sort_order", { ascending: true }),
    sb!.from("events").select("*").order("created_at", { ascending: false }).limit(2000),
  ]);

  const stats = summarize((events ?? []) as EventRow[]);

  return (
    <Shell wide>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-[11px] tracking-[0.22em] text-red">وارد شدهاید</p>
          <h1 className="mt-1 font-heading text-[26px]">پنل استودیو</h1>
          <p className="text-[13px] text-ink/70">{user.email}</p>
        </div>
        <form action={signOut}>
          <button className="min-h-10 rounded-full border border-ink/20 px-4 font-heading text-[11px] tracking-[0.12em]">
            خروج
          </button>
        </form>
      </div>

      {/* ── آمار ─────────────────────────────────────────────────────── */}
      <section className="mt-8">
        <h2 className="font-heading text-[11px] tracking-[0.2em] text-ink/70">دانلودها و کلیکها</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="دانلود" value={stats.downloads} />
          <Stat label="کلیک بیرونی" value={stats.clicks} />
          <Stat label="مشترک ایمیل" value={stats.subscribers} />
          <Stat label="رویداد نگهداشته" value={stats.total} note="۲۰۰۰ مورد آخر" />
        </div>
        {stats.top.length > 0 && (
          <table className="mt-4 w-full text-right text-[12.5px]">
            <thead>
              <tr className="border-b border-ink/12 text-ink/70">
                <th className="py-1.5 font-normal">صفحه</th>
                <th className="py-1.5 font-normal">دانلود</th>
                <th className="py-1.5 font-normal">کلیک</th>
              </tr>
            </thead>
            <tbody>
              {stats.top.slice(0, 8).map((row) => (
                <tr key={row.slug} className="border-b border-ink/6">
                  <td className="py-1.5">{row.slug}</td>
                  <td className="py-1.5 tabular-nums">{row.downloads || "۰"}</td>
                  <td className="py-1.5 tabular-nums">{row.clicks || "۰"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* ── صفحهها ───────────────────────────────────────────────────── */}
      <Panel
        title="صفحهها"
        hint="هر صفحهی رایگان یک ردیف در جدول images است. فایل در پوشهی public سایت (public/files) یا در باکِت public آپلود میشود. اگر فایل خالی بماند، دکمهی دانلود روی سایت نمیآید."
      >
        <ItemList
          items={(images ?? []) as ArtworkImage[]}
          toggle={toggleImage}
          remove={deleteImage}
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
                label="توضیح یکخطی"
                name="description"
                defaultValue={f?.description ?? ""}
                textarea
              />
              <Field
                label="متن جایگزین تصویر (برای دسترسپذیری)"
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
                label="مسیر پیشنمایش"
                name="preview_path"
                defaultValue={f?.preview_path ?? ""}
                placeholder="/previews/january-2027.png"
              />
              <Field
                label="مسیر فایل دانلود"
                name="download_path"
                defaultValue={f?.download_path ?? ""}
                placeholder="/files/january-2027.pdf"
              />
              <Field label="یا فایل را آپلود کنید (PDF/PNG، تا ۱۵ مگابایت)" name="file" type="file" />
              <Field label="یا تصویر پیشنمایش را آپلود کنید" name="preview" type="file" />
            </>
          )}
          action={saveImage}
          labelOf={(f) => `${f.title} · ${STUDY_LABELS[f.study] ?? f.study}`}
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
              <Field
                label="لینک فروشگاه (https)"
                name="url"
                defaultValue={k?.url}
                required
              />
              <Field label="توضیح شما" name="note" defaultValue={k?.note} textarea required />
              <Checkbox label="لینک آمازون است" name="is_amazon" defaultChecked={k?.is_amazon} />
              <Field label="تصویر (اختیاری)" name="image" type="file" />
            </>
          )}
          action={savePick}
          labelOf={(k) => `${k.title} · ${k.category}`}
        />
      </Panel>
    </Shell>
  );
}

/* ── Small building blocks ─────────────────────────────────────────────── */

function summarize(events: EventRow[]) {
  const map = new Map<string, { slug: string; downloads: number; clicks: number }>();
  let downloads = 0;
  let clicks = 0;
  let subscribers = 0;

  for (const e of events) {
    if (e.type === "signup") {
      subscribers += 1;
      continue;
    }
    if (e.type === "download") downloads += 1;
    if (e.type === "outbound_click") clicks += 1;
    const slug = e.slug ?? "unknown";
    const row = map.get(slug) ?? { slug, downloads: 0, clicks: 0 };
    if (e.type === "download") row.downloads += 1;
    if (e.type === "outbound_click") row.clicks += 1;
    map.set(slug, row);
  }

  const top = [...map.values()].sort((a, b) => b.downloads + b.clicks - (a.downloads + a.clicks));
  return { downloads, clicks, subscribers, total: events.length, top };
}

function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div
      dir="rtl"
      className={`mx-auto px-5 pt-10 pb-16 ${wide ? "max-w-3xl" : "max-w-md"} [font-family:var(--font-body)]`}
    >
      {children}
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-ink/15 bg-blush/40 p-4 text-[13px] leading-relaxed">
      {children}
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-lg border border-ink/12 px-3 py-2.5">
      <p className="font-heading text-[20px] tabular-nums">{value}</p>
      <p className="text-[11px] tracking-[0.06em] text-ink/70">{label}</p>
      {note && <p className="text-[9px] text-ink/45">{note}</p>}
    </div>
  );
}

function Panel({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="font-heading text-[18px]">{title}</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-ink/70">{hint}</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  textarea,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  placeholder?: string;
}) {
  const cls =
    "mt-1 w-full rounded-lg border border-ink/20 bg-paper px-3 text-[14px] focus:border-red focus:outline-none";
  return (
    <label className="block">
      <span className="font-heading text-[11px] tracking-[0.06em] text-ink/70">{label}</span>
      {textarea ? (
        <textarea
          name={name}
          defaultValue={defaultValue}
          required={required}
          rows={2}
          placeholder={placeholder}
          className={`${cls} py-2`}
        />
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={defaultValue}
          required={required}
          placeholder={placeholder}
          className={`${cls} min-h-10`}
        />
      )}
    </label>
  );
}

function Select({
  label,
  name,
  defaultValue,
  options,
  render,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  options: string[];
  render: (option: string) => string;
}) {
  return (
    <label className="block">
      <span className="font-heading text-[11px] tracking-[0.06em] text-ink/70">{label}</span>
      <select
        name={name}
        defaultValue={defaultValue}
        className="mt-1 min-h-10 w-full rounded-lg border border-ink/20 bg-paper px-3 text-[14px] focus:border-red focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {render(o)}
          </option>
        ))}
      </select>
    </label>
  );
}

function Checkbox({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-[12.5px] text-ink/70">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-[#9E0B0F]"
      />
      {label}
    </label>
  );
}

type ToggleFn = (formData: FormData) => Promise<void>;
type RemoveFn = (formData: FormData) => Promise<void>;

function ItemList<T extends { id: string; is_published: boolean }>({
  items,
  action,
  toggle,
  remove,
  renderFields,
  labelOf,
}: {
  items: T[];
  action: (formData: FormData) => Promise<void>;
  toggle: ToggleFn;
  remove: RemoveFn;
  renderFields: (item?: T) => React.ReactNode;
  labelOf: (item: T) => string;
}) {
  return (
    <div className="space-y-3">
      <details className="rounded-lg border border-ink/15 bg-blush/25 p-3">
        <summary className="cursor-pointer font-heading text-[13px]">+ افزودن</summary>
        <form action={action} className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {renderFields()}
          <div className="sm:col-span-2">
            <Checkbox label="منتشر شود (روی سایت دیده شود)" name="is_published" defaultChecked />
          </div>
          <button className="min-h-10 rounded-full bg-red px-5 font-heading text-[11px] text-paper sm:col-span-2 sm:justify-self-start">
            ذخیره
          </button>
        </form>
      </details>

      {items.map((item) => (
        <div key={item.id} className="rounded-lg border border-ink/12 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-heading text-[13.5px]">{labelOf(item)}</p>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 font-heading text-[9px] ${
                  item.is_published ? "bg-blush text-red" : "bg-ink/8 text-ink/70"
                }`}
              >
                {item.is_published ? "منتشرشده" : "پنهان"}
              </span>
              <form action={toggle}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="next" value={String(!item.is_published)} />
                <button className="min-h-8 rounded-full border border-ink/20 px-2.5 text-[10.5px]">
                  {item.is_published ? "پنهان کن" : "منتشر کن"}
                </button>
              </form>
              <form action={remove}>
                <input type="hidden" name="id" value={item.id} />
                <button className="min-h-8 rounded-full border border-red/30 px-2.5 text-[10.5px] text-red">
                  حذف
                </button>
              </form>
            </div>
          </div>

          <details className="mt-2">
            <summary className="cursor-pointer text-[11px] text-ink/70">ویرایش</summary>
            <form action={action} className="mt-2 grid gap-2.5 sm:grid-cols-2">
              <input type="hidden" name="id" value={item.id} />
              {renderFields(item)}
              <div className="sm:col-span-2">
                <Checkbox
                  label="منتشر شود (روی سایت دیده شود)"
                  name="is_published"
                  defaultChecked={item.is_published}
                />
              </div>
              <button className="min-h-10 rounded-full bg-ink px-5 font-heading text-[11px] text-paper sm:col-span-2 sm:justify-self-start">
                بهروزرسانی
              </button>
            </form>
          </details>
        </div>
      ))}
    </div>
  );
}
