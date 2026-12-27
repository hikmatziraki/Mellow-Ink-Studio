import type { Metadata } from "next";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminLogin } from "@/components/admin-login";
import { isSupabaseConfigured } from "@/lib/supabase-browser";
import {
  signOut,
  saveFreebie,
  toggleFreebie,
  deleteFreebie,
  saveProduct,
  toggleProduct,
  deleteProduct,
  savePick,
  togglePick,
  deletePick,
} from "./actions";
import type { EventRow, Freebie, Pick, Product } from "@/lib/database.types";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <Shell>
        <Notice>
          Supabase isn&apos;t connected yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, then restart.
          Step 2 of the work order sets this up.
        </Notice>
      </Shell>
    );
  }

  const user = await currentAdmin();
  if (!user) {
    return (
      <Shell>
        <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">private area</p>
        <h1 className="mt-2 font-heading text-[26px]">Studio admin</h1>
        <p className="mt-2 text-[13.5px] text-ink/60">Only the studio owner can sign in.</p>
        <AdminLogin />
      </Shell>
    );
  }

  const sb = await supabaseAuth();
  const [{ data: freebies }, { data: products }, { data: picks }, { data: events }] =
    await Promise.all([
      sb!.from("freebies").select("*").order("sort_order"),
      sb!.from("products").select("*").order("sort_order"),
      sb!.from("picks").select("*").order("sort_order"),
      sb!.from("events").select("*").order("created_at", { ascending: false }).limit(2000),
    ]);

  const stats = summarize((events ?? []) as EventRow[]);

  return (
    <Shell wide>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">signed in</p>
          <h1 className="mt-1 font-heading text-[26px]">Studio admin</h1>
          <p className="text-[12px] text-ink/50">{user.email}</p>
        </div>
        <form action={signOut}>
          <button className="min-h-10 rounded-full border border-ink/20 px-4 font-heading text-[11px] tracking-[0.12em] uppercase">
            Sign out
          </button>
        </form>
      </div>

      {/* ── Stats ───────────────────────────────────────────────────── */}
      <section className="mt-8">
        <h2 className="font-heading text-[11px] tracking-[0.2em] text-ink/50 uppercase">
          Downloads &amp; clicks
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Downloads" value={stats.downloads} />
          <Stat label="Link clicks" value={stats.clicks} />
          <Stat label="Subscribers" value={stats.subscribers} note="this list" />
          <Stat label="Events kept" value={stats.total} note="last 2,000" />
        </div>
        {stats.top.length > 0 && (
          <table className="mt-4 w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-ink/12 text-ink/45">
                <th className="py-1.5 font-normal">Item</th>
                <th className="py-1.5 text-right font-normal">Downloads</th>
                <th className="py-1.5 text-right font-normal">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {stats.top.slice(0, 8).map((row) => (
                <tr key={row.slug} className="border-b border-ink/6">
                  <td className="py-1.5">{row.slug}</td>
                  <td className="py-1.5 text-right tabular-nums">{row.downloads || "—"}</td>
                  <td className="py-1.5 text-right tabular-nums">{row.clicks || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* ── Freebies ────────────────────────────────────────────────── */}
      <Panel title="Freebies" hint="PDF/JPG files go in the freebies bucket. Leave the file empty to hide the download button.">
        <ItemList
          items={(freebies ?? []) as Freebie[]}
          toggle={toggleFreebie}
          remove={deleteFreebie}
          renderFields={(f) => (
            <>
              <Field label="Slug" name="slug" defaultValue={f?.slug} required />
              <Field label="Title" name="title" defaultValue={f?.title} required />
              <Field label="Sort order" name="sort_order" type="number" defaultValue={String(f?.sort_order ?? 0)} />
              <Field label="Month label" name="month_label" defaultValue={f?.month_label ?? ""} placeholder="Jan 2027" />
              <Select
                label="Kind"
                name="kind"
                defaultValue={f?.kind ?? "calendar"}
                options={["calendar", "wallpaper", "tracker", "other"]}
              />
              <Field label="Description" name="description" defaultValue={f?.description ?? ""} textarea />
              <Field label="File (PDF/JPG, ≤15 MB)" name="file" type="file" />
              <Field label="Preview image (optional)" name="preview" type="file" />
            </>
          )}
          action={saveFreebie}
          labelOf={(f) => `${f.title} · ${f.kind}`}
        />
      </Panel>

      {/* ── Products ────────────────────────────────────────────────── */}
      <Panel title="Products" hint="Checkout links must be https:// — they open the shop's own page.">
        <ItemList
          items={(products ?? []) as Product[]}
          toggle={toggleProduct}
          remove={deleteProduct}
          renderFields={(p) => (
            <>
              <Field label="Slug" name="slug" defaultValue={p?.slug} required />
              <Field label="Title" name="title" defaultValue={p?.title} required />
              <Field label="Sort order" name="sort_order" type="number" defaultValue={String(p?.sort_order ?? 0)} />
              <Field label="Price label" name="price_label" defaultValue={p?.price_label ?? ""} placeholder="$32" />
              <Field label="Checkout link (https)" name="checkout_url" defaultValue={p?.checkout_url} required />
              <Field label="Description" name="description" defaultValue={p?.description ?? ""} textarea />
              <Field label="Image (JPG/PNG)" name="image" type="file" />
            </>
          )}
          action={saveProduct}
          labelOf={(p) => `${p.title} · ${p.price_label ?? "—"}`}
        />
      </Panel>

      {/* ── Picks ───────────────────────────────────────────────────── */}
      <Panel title="Picks" hint="Direct store links only. Tick Amazon so the disclosure shows next to it.">
        <ItemList
          items={(picks ?? []) as Pick[]}
          toggle={togglePick}
          remove={deletePick}
          renderFields={(k) => (
            <>
              <Field label="Slug" name="slug" defaultValue={k?.slug} required />
              <Field label="Title" name="title" defaultValue={k?.title} required />
              <Field label="Sort order" name="sort_order" type="number" defaultValue={String(k?.sort_order ?? 0)} />
              <Field label="Store name" name="store" defaultValue={k?.store ?? ""} placeholder="Amazon" />
              <Select
                label="Category"
                name="category"
                defaultValue={k?.category ?? "other"}
                options={["planner", "frame", "supply", "other"]}
              />
              <Field label="Store link (https)" name="url" defaultValue={k?.url} required />
              <Field label="Your note" name="note" defaultValue={k?.note} textarea required />
              <Checkbox label="This is an Amazon link" name="is_amazon" defaultChecked={k?.is_amazon} />
              <Field label="Image (optional)" name="image" type="file" />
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

  const top = [...map.values()].sort(
    (a, b) => b.downloads + b.clicks - (a.downloads + a.clicks),
  );
  return { downloads, clicks, subscribers, total: events.length, top };
}

function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`mx-auto px-5 pt-10 pb-16 ${wide ? "max-w-3xl" : "max-w-md"}`}>{children}</div>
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
      <p className="text-[10px] tracking-[0.12em] text-ink/45 uppercase">{label}</p>
      {note && <p className="text-[9px] text-ink/35">{note}</p>}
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
      <p className="mt-1 text-[12px] leading-relaxed text-ink/50">{hint}</p>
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
      <span className="font-heading text-[10px] tracking-[0.14em] text-ink/50 uppercase">{label}</span>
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
}: {
  label: string;
  name: string;
  defaultValue?: string;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="font-heading text-[10px] tracking-[0.14em] text-ink/50 uppercase">{label}</span>
      <select
        name={name}
        defaultValue={defaultValue}
        className="mt-1 min-h-10 w-full rounded-lg border border-ink/20 bg-paper px-3 text-[14px] focus:border-red focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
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
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 accent-[#9E0B0F]" />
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
        <summary className="cursor-pointer font-heading text-[12px] tracking-[0.1em] uppercase">
          + Add new
        </summary>
        <form action={action} className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {renderFields()}
          <div className="sm:col-span-2">
            <Checkbox label="Published (visible on the site)" name="is_published" defaultChecked />
          </div>
          <button className="min-h-10 rounded-full bg-red px-5 font-heading text-[11px] tracking-[0.12em] text-paper uppercase sm:col-span-2 sm:justify-self-start">
            Save
          </button>
        </form>
      </details>

      {items.map((item) => (
        <div key={item.id} className="rounded-lg border border-ink/12 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-heading text-[13.5px]">{labelOf(item)}</p>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 font-heading text-[9px] tracking-[0.12em] uppercase ${
                  item.is_published ? "bg-blush text-red" : "bg-ink/8 text-ink/45"
                }`}
              >
                {item.is_published ? "live" : "hidden"}
              </span>
              <form action={toggle}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="next" value={String(!item.is_published)} />
                <button className="min-h-8 rounded-full border border-ink/20 px-2.5 text-[10.5px] tracking-[0.08em] uppercase">
                  {item.is_published ? "Hide" : "Show"}
                </button>
              </form>
              <form action={remove}>
                <input type="hidden" name="id" value={item.id} />
                <button className="min-h-8 rounded-full border border-red/30 px-2.5 text-[10.5px] tracking-[0.08em] text-red uppercase">
                  Delete
                </button>
              </form>
            </div>
          </div>

          <details className="mt-2">
            <summary className="cursor-pointer text-[11px] tracking-[0.08em] text-ink/50 uppercase">
              Edit
            </summary>
            <form action={action} className="mt-2 grid gap-2.5 sm:grid-cols-2">
              <input type="hidden" name="id" value={item.id} />
              {renderFields(item)}
              <div className="sm:col-span-2">
                <Checkbox
                  label="Published (visible on the site)"
                  name="is_published"
                  defaultChecked={item.is_published}
                />
              </div>
              <button className="min-h-10 rounded-full bg-ink px-5 font-heading text-[11px] tracking-[0.12em] text-paper uppercase sm:col-span-2 sm:justify-self-start">
                Update
              </button>
            </form>
          </details>
        </div>
      ))}
    </div>
  );
}
