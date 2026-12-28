import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminLogin } from "@/components/admin-login";
import { isSupabaseConfigured } from "@/lib/supabase-browser";
import { UploadField } from "@/components/admin/upload-field";
import {
  AdminNav,
  Checkbox,
  Extra,
  Field,
  ItemList,
  Notice,
  Panel,
  Select,
  ShareList,
  Shell,
  Stat,
} from "@/components/admin/ui";
import {
  dailySeries,
  kabulDay,
  kabulMoment,
  pageRows,
  peak,
  sourceLabel,
  sourceRows,
  totals,
} from "@/lib/admin-stats";
import {
  NOT_RECORDED,
  browserRows,
  countryRows,
  countryLabel,
  deviceRows,
  type VisitorRow,
} from "@/lib/visitor";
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
  title: "Studio panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const STUDY_LABELS: Record<string, string> = {
  calendar: "Calendar",
  tracker: "Habit tracker",
  wallpaper: "Wallpaper",
  print: "Print",
  sticker: "Sticker sheet",
};

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <Shell>
        <Notice>
          Supabase is not connected. Put <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code> and restart the
          server.
        </Notice>
      </Shell>
    );
  }

  const user = await currentAdmin();
  if (!user) {
    return (
      <Shell>
        <p className="font-heading text-[11px] tracking-[0.22em] text-red">Private</p>
        <h1 className="mt-2 font-heading text-[26px]">Studio panel</h1>
        <p className="mt-2 text-[13.5px] text-ink/70">Only the studio owner can sign in.</p>
        <AdminLogin />
      </Shell>
    );
  }

  const sb = await supabaseAuth();
  const [{ data: images }, { data: picks }, eventResult] = await Promise.all([
    sb!.from("images").select("*").order("position", { ascending: true }),
    sb!.from("picks").select("*").order("sort_order", { ascending: true }),
    sb!
      .from("events")
      .select("type,slug,path,created_at,referrer_host,utm_source,country,device,browser")
      .order("created_at", { ascending: false })
      .limit(5000),
  ]);

  const events = eventResult.data;
  const eventsError = eventResult.error?.message ?? null;

  const rows = (events ?? []) as {
    type: string;
    slug: string | null;
    path: string | null;
    created_at: string;
    referrer_host: string | null;
    utm_source: string | null;
    country: string | null;
    device: string | null;
    browser: string | null;
  }[];
  const now = new Date();
  const today = kabulDay(now);
  const last14 = dailySeries(rows, 14, now);
  const last7 = last14.slice(-7);
  const sum = totals(rows);
  const todayBucket = last14.find((day) => day.key === today);
  const top = pageRows(rows).slice(0, 8);
  const sources = sourceRows(rows).slice(0, 8);
  const countries = countryRows(rows);
  const devices = deviceRows(rows);
  const browsers = browserRows(rows);
  // Every visit as it was written down, the newest first. Old rows say Not
  // recorded because those fields were not being kept when they arrived.
  const visits = rows.filter((row) => row.type === "page_view").slice(0, 12);
  // A page view is recorded by path, a download by piece. Only a piece has a Pin Kit.
  const pieceSlugs = new Set(((images ?? []) as ArtworkImage[]).map((item) => item.slug));
  const ceiling = peak(last14);
  const lastEvent = rows[0]?.created_at ?? null;

  return (
    <Shell wide>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-heading text-[11px] tracking-[0.22em] text-red">Signed in</p>
          <h1 className="mt-1 font-heading text-[26px]">Studio panel</h1>
          <p className="text-[13px] text-ink/70">{user.email}</p>
        </div>
        <form action={signOut}>
          <button className="min-h-10 rounded-full border border-ink/20 px-4 font-heading text-[11px] tracking-[0.12em]">
            Sign out
          </button>
        </form>
      </div>

      <AdminNav active="/admin" />

      {eventsError && (
        <div className="mt-5">
          <Notice>
            The visits table refused to answer, so the numbers below are empty rather than zero.
            Nothing was invented to fill the gap. What the database said: <code>{eventsError}</code>
          </Notice>
        </div>
      )}

      {/* ── the numbers, in Kabul time ────────────────────────────────── */}
      <section className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-[11px] tracking-[0.2em] text-ink/70">
            Numbers in Kabul time
          </h2>
          <p className="text-[10.5px] text-ink/60">
            Today {today}
            {lastEvent ? `, last event ${kabulMoment(lastEvent)}` : ""}
          </p>
        </div>
        <p className="mt-1 text-[10.5px] leading-relaxed text-ink/60">
          Everything on this page is counted from the visits themselves. No number is filled in to
          make the studio look busier, and no source is guessed: a visit with no trail is called
          Direct, and a visit from before a field was being kept says Not recorded.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Page views" value={sum.views} />
          <Stat label="Downloads" value={sum.downloads} />
          <Stat label="Outbound clicks" value={sum.clicks} />
          <Stat
            label="Today"
            value={todayBucket ? todayBucket.views + todayBucket.downloads : 0}
            note="views and downloads"
          />
        </div>

        <div className="mt-4 rounded-lg border border-ink/12 p-3">
          <div className="flex items-end justify-between gap-1">
            {last14.map((day) => {
              const height = Math.max(
                2,
                Math.round(((day.views + day.downloads + day.clicks + day.signups) / ceiling) * 64),
              );
              return (
                <div key={day.key} className="flex flex-1 flex-col items-center gap-1">
                  <span
                    className={`w-full rounded-sm ${day.key === today ? "bg-red" : "bg-ink/25"}`}
                    style={{ height }}
                    title={`${day.label}: ${day.views} views, ${day.downloads} downloads, ${day.clicks} clicks`}
                  />
                  <span className="text-[8px] text-ink/45">{day.key.slice(-2)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] text-ink/55">The last 14 days. Today is red.</p>
        </div>

        <table className="mt-4 w-full text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-ink/12 text-ink/70">
              <th className="py-1.5 font-normal">Day</th>
              <th className="py-1.5 font-normal">Views</th>
              <th className="py-1.5 font-normal">Downloads</th>
              <th className="py-1.5 font-normal">Clicks</th>
              <th className="py-1.5 font-normal">Signups</th>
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

        <div className="mt-6">
          <h3 className="font-heading text-[11px] tracking-[0.18em] text-ink/70">
            Where the page views came from
          </h3>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink/60">
            One line per place. A link with a tag is named by its tag, otherwise the browser says
            which site sent the reader, otherwise it is Direct. An app that hides where a link came
            from, WhatsApp among them, also lands in Direct.
          </p>
          <ShareList rows={sources} total={sum.views} empty="No visits recorded yet." />
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="font-heading text-[11px] tracking-[0.18em] text-ink/70">
              Which country they are in
            </h3>
            <p className="mt-1 text-[10.5px] leading-relaxed text-ink/60">
              Read from the network the visit came in on, before the page loads. Only the two letter
              country code is kept. The address itself is never stored, so the panel can say where a
              reader is without keeping anything that points at who they are. A visit through a VPN
              shows the country of that network, not the country the reader is sitting in.
            </p>
            <ShareList
              rows={countries.slice(0, 8)}
              total={sum.views}
              empty="No visits recorded yet."
            />
          </div>

          <div>
            <h3 className="font-heading text-[11px] tracking-[0.18em] text-ink/70">
              What they read it on
            </h3>
            <p className="mt-1 text-[10.5px] leading-relaxed text-ink/60">
              The kind of screen, and the program that opened the page, both read from the
              browser&apos;s own name for itself.
            </p>
            <ShareList
              rows={devices.slice(0, 6)}
              total={sum.views}
              empty="No visits recorded yet."
            />
            <h4 className="mt-3 font-heading text-[10.5px] tracking-[0.16em] text-ink/60">
              Browser
            </h4>
            <ShareList
              rows={browsers.slice(0, 6)}
              total={sum.views}
              empty="No visits recorded yet."
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="font-heading text-[11px] tracking-[0.18em] text-ink/70">
            The last visits, one line each
          </h3>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink/60">
            Each visit exactly as it was written down: when in Kabul time, which page, what sent it,
            which country the network was in, and what it was read on. A visit from before a field
            was being kept says Not recorded. Nothing here is filled in afterwards.
          </p>
          {visits.length === 0 ? (
            <p className="mt-2 text-[12.5px] text-ink/60">No visits recorded yet.</p>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-ink/12 text-ink/70">
                    <th className="py-1.5 font-normal">When</th>
                    <th className="py-1.5 font-normal">Page</th>
                    <th className="py-1.5 font-normal">Came from</th>
                    <th className="py-1.5 font-normal">Country</th>
                    <th className="py-1.5 font-normal">Device</th>
                    <th className="py-1.5 font-normal">Browser</th>
                  </tr>
                </thead>
                <tbody>
                  {visits.map((visit, index) => (
                    <tr key={`${visit.created_at}-${index}`} className="border-b border-ink/6">
                      <td className="py-1.5 whitespace-nowrap">{kabulMoment(visit.created_at)}</td>
                      <td className="py-1.5">{visit.path || visit.slug || "/"}</td>
                      <td className="py-1.5">{sourceLabel(visit)}</td>
                      <td className="py-1.5">{countryLabel(visit.country)}</td>
                      <td className="py-1.5">{visit.device?.trim() || NOT_RECORDED}</td>
                      <td className="py-1.5">{visit.browser?.trim() || NOT_RECORDED}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {top.length > 0 && (
          <table className="mt-6 w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-ink/12 text-ink/70">
                <th className="py-1.5 font-normal">Page</th>
                <th className="py-1.5 font-normal">Views</th>
                <th className="py-1.5 font-normal">Downloads</th>
                <th className="py-1.5 font-normal">Clicks</th>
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

      {/* ── pages ─────────────────────────────────────────────────────── */}
      <Panel
        title="Pages"
        hint="Every free page is one row in the images table. Send the file from your phone or type the path inside the site. If the file stays empty, the download button does not appear on the site."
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
                Pin Kit
              </Link>
              <Link
                href={`/p/${f.slug}`}
                className="min-h-8 rounded-full border border-ink/20 px-2.5 text-[10.5px] leading-8"
              >
                See the page
              </Link>
            </>
          )}
          renderFields={(f) => (
            <>
              <Field label="Title" name="title" defaultValue={f?.title} required />
              <Field
                label="Page address (English)"
                name="slug"
                defaultValue={f?.slug}
                placeholder="january-2027"
                required
              />
              <Field
                label="One line description"
                name="description"
                defaultValue={f?.description ?? ""}
                textarea
              />
              <Field
                label="Image alt text (for screen readers)"
                name="alt_text"
                defaultValue={f?.alt_text ?? ""}
              />
              <Select
                label="Kind of piece"
                name="study"
                defaultValue={f?.study ?? "calendar"}
                options={Object.keys(STUDY_LABELS)}
                render={(o) => STUDY_LABELS[o] ?? o}
              />
              <Field
                label="Order"
                name="position"
                type="number"
                defaultValue={String(f?.position ?? 0)}
              />
              <Extra>
                <Field
                  label="Preview path"
                  name="preview_path"
                  defaultValue={f?.preview_path ?? ""}
                  placeholder="/previews/january-2027.png"
                />
                <Field
                  label="Download path"
                  name="download_path"
                  defaultValue={f?.download_path ?? ""}
                  placeholder="/files/january-2027.pdf"
                />
                <UploadField
                  label="Or send the preview from your phone"
                  folder="previews"
                  targetName="preview_upload_path"
                  accept="image/*"
                  defaultValue={f?.preview_path ?? ""}
                  hint="PNG, JPG or WebP, up to 25 MB. Goes straight to storage."
                />
                <UploadField
                  label="Or send the download file from your phone"
                  folder="files"
                  targetName="download_upload_path"
                  defaultValue={f?.download_path ?? ""}
                  hint="PDF or PNG, up to 25 MB. Goes straight to storage."
                />
              </Extra>
            </>
          )}
        />
      </Panel>

      {/* ── picks ─────────────────────────────────────────────────────── */}
      <Panel
        title="Picks"
        hint="A shop link and your own words about it. If the link is an Amazon one, tick the box so the disclosure line sits next to it."
      >
        <ItemList
          items={(picks ?? []) as Pick[]}
          toggle={togglePick}
          remove={deletePick}
          action={savePick}
          labelOf={(k) => `${k.title} · ${k.category}`}
          renderFields={(k) => (
            <>
              <Field label="Title" name="title" defaultValue={k?.title} required />
              <Field label="Page address" name="slug" defaultValue={k?.slug} required />
              <Field
                label="Order"
                name="sort_order"
                type="number"
                defaultValue={String(k?.sort_order ?? 0)}
              />
              <Field label="Shop name" name="store" defaultValue={k?.store ?? ""} />
              <Select
                label="Category"
                name="category"
                defaultValue={k?.category ?? "other"}
                options={["planner", "frame", "supply", "other"]}
                render={(o) => o}
              />
              <Field label="Shop link (https)" name="url" defaultValue={k?.url} required />
              <Field label="Your note" name="note" defaultValue={k?.note} textarea required />
              <Checkbox label="This is an Amazon link" name="is_amazon" defaultChecked={k?.is_amazon} />
              <Extra>
                <UploadField
                  label="Image, if you have one"
                  folder="picks"
                  targetName="pick_upload_path"
                  accept="image/*"
                  defaultValue={k?.image_path ?? ""}
                />
              </Extra>
            </>
          )}
        />
      </Panel>
    </Shell>
  );
}
