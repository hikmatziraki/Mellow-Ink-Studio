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
  Fold,
  Head,
  How,
  ItemList,
  Notice,
  Panel,
  Row,
  Rows,
  Select,
  ShareList,
  Shell,
  Stat,
  Sub,
} from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/admin-form";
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
        <Notice tone="warn">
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
        <Head label="Private" title="Studio panel" note="Only the studio owner can sign in." />
        <div className="panel mt-[var(--gap-block)]">
          <AdminLogin />
        </div>
      </Shell>
    );
  }

  const sb = await supabaseAuth();
  const [{ data: images }, { data: picks }, { data: sets }, eventResult] = await Promise.all([
    // The same order the site uses: the position number, then the newest arrival.
    sb!
      .from("images")
      .select("*")
      .order("position", { ascending: true })
      .order("created_at", { ascending: false }),
    sb!
      .from("picks")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    sb!.from("collections").select("id,title,position").order("position", { ascending: true }),
    sb!
      .from("events")
      .select("type,slug,path,created_at,referrer_host,utm_source,country,device,browser")
      .order("created_at", { ascending: false })
      .limit(5000),
  ]);

  const collections = (sets ?? []) as { id: string; title: string }[];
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
  const top = pageRows(rows).slice(0, 5);
  const sources = sourceRows(rows).slice(0, 5);
  const countries = countryRows(rows).slice(0, 5);
  const devices = deviceRows(rows).slice(0, 4);
  const browsers = browserRows(rows).slice(0, 4);
  // Every visit as it was written down, the newest first. Old rows say Not
  // recorded because those fields were not being kept when they arrived.
  const visits = rows.filter((row) => row.type === "page_view").slice(0, 5);
  // A page view is recorded by path, a download by piece. Only a piece has a Pin Kit.
  const pieceSlugs = new Set(((images ?? []) as ArtworkImage[]).map((item) => item.slug));
  const ceiling = peak(last14);
  const lastEvent = rows[0]?.created_at ?? null;

  return (
    <Shell wide>
      <Head
        label="Signed in"
        title="Studio panel"
        note={user.email ?? ""}
        aside={
          <AdminForm
            action={signOut}
            submit="Sign out"
            pendingLabel="Signing out…"
            variant="quiet"
            bar="inline"
          />
        }
      />

      <AdminNav active="/admin" />

      {eventsError && (
        <div className="mt-5">
          <Notice tone="warn">
            The visits table refused to answer, so the numbers below are empty rather than zero.
            Nothing was invented to fill the gap. What the database said: <code>{eventsError}</code>
          </Notice>
        </div>
      )}

      {/* ── the numbers, in Kabul time ────────────────────────────────── */}
      <section className="section-gap min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="type-h2">Numbers</h2>
          <p className="text-[12px] text-ink/50">
            Kabul time. Today {today}
            {lastEvent ? `, last event ${kabulMoment(lastEvent)}` : ""}
          </p>
        </div>

        <div className="mt-[var(--gap-block)] grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Page views" value={sum.views} />
          <Stat label="Downloads" value={sum.downloads} />
          <Stat label="Outbound clicks" value={sum.clicks} />
          <Stat
            label="Today"
            value={todayBucket ? todayBucket.views + todayBucket.downloads : 0}
            note="views and downloads"
          />
        </div>

        <div className="panel mt-3 min-w-0">
          <div className="flex items-end justify-between gap-1">
            {last14.map((day) => {
              const height = Math.max(
                2,
                Math.round(((day.views + day.downloads + day.clicks + day.signups) / ceiling) * 64),
              );
              return (
                <div key={day.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <span
                    className={`w-full rounded-full ${day.key === today ? "bg-red" : "bg-ink/20"}`}
                    style={{ height }}
                    title={`${day.label}: ${day.views} views, ${day.downloads} downloads, ${day.clicks} clicks`}
                  />
                  <span className="text-[9px] text-ink/40">{day.key.slice(-2)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11.5px] text-ink/50">The last 14 days. Today is red.</p>
        </div>

        <div className="mt-3">
          <How title="How these numbers are counted">
            <p>
              Everything on this page is counted from the visits themselves. No number is filled in
              to make the studio look busier, and no source is guessed: a visit with no trail is
              called Direct, and a visit from before a field was being kept says Not recorded.
            </p>
            <p>
              Country comes from the network the visit arrived on, before the page loads, and only
              the two letter code is kept. The address itself is never stored, so the panel can say
              where a reader is without keeping anything that points at who they are. A visit through
              a VPN shows the country of that network, not the country the reader is sitting in.
            </p>
            <p>The device and the browser are both read from the browser&apos;s own name for itself.</p>
          </How>
        </div>

        <div className="panel mt-3 min-w-0">
          <Sub
            title="Where the page views came from"
            note="A link with a tag is named by its tag, otherwise the browser says which site sent the reader, otherwise it is Direct. An app that hides where a link came from, WhatsApp among them, also lands in Direct."
          />
          <ShareList rows={sources} total={sum.views} empty="No visits recorded yet." />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="panel min-w-0">
            <Sub title="Which country they are in" />
            <ShareList rows={countries} total={sum.views} empty="No visits recorded yet." />
          </div>

          <div className="panel min-w-0">
            <Sub title="What they read it on" />
            <ShareList rows={devices} total={sum.views} empty="No visits recorded yet." />
            <p className="mt-4 font-heading text-[11.5px] tracking-[0.08em] text-ink/45">Browser</p>
            <ShareList rows={browsers} total={sum.views} empty="No visits recorded yet." />
          </div>
        </div>

        <Fold title="The last seven days">
          <Rows head={["Day", "Views", "Downloads", "Clicks", "Signups"]}>
            {[...last7].reverse().map((day) => (
              <Row key={day.key}>
                <td className="py-2 pr-4 whitespace-nowrap">{day.label}</td>
                <td className="py-2 pr-4 tabular-nums">{day.views}</td>
                <td className="py-2 pr-4 tabular-nums">{day.downloads}</td>
                <td className="py-2 pr-4 tabular-nums">{day.clicks}</td>
                <td className="py-2 tabular-nums">{day.signups}</td>
              </Row>
            ))}
          </Rows>
        </Fold>

        <Fold title="The last visits" note="the newest five">
          <Rows head={["When", "Page", "Came from", "Country", "Device", "Browser"]}>
            {visits.map((visit, index) => (
              <Row key={`${visit.created_at}-${index}`}>
                <td className="py-2 pr-4 whitespace-nowrap">{kabulMoment(visit.created_at)}</td>
                <td className="py-2 pr-4 break-all">{visit.path || visit.slug || "/"}</td>
                <td className="py-2 pr-4">{sourceLabel(visit)}</td>
                <td className="py-2 pr-4">{countryLabel(visit.country)}</td>
                <td className="py-2 pr-4">{visit.device?.trim() || NOT_RECORDED}</td>
                <td className="py-2">{visit.browser?.trim() || NOT_RECORDED}</td>
              </Row>
            ))}
          </Rows>
        </Fold>

        {top.length > 0 && (
          <Fold title="The pages that were opened" note="the busiest five">
            <Rows head={["Page", "Views", "Downloads", "Clicks"]}>
              {top.map((row) => (
                <Row key={row.slug}>
                  <td className="py-2 pr-4 break-all">
                    {pieceSlugs.has(row.slug) ? (
                      <Link href={`/admin/pins/${row.slug}`} className="ink-link">
                        {row.slug}
                      </Link>
                    ) : (
                      row.slug
                    )}
                  </td>
                  <td className="py-2 pr-4 tabular-nums">{row.views}</td>
                  <td className="py-2 pr-4 tabular-nums">{row.downloads}</td>
                  <td className="py-2 tabular-nums">{row.clicks}</td>
                </Row>
              ))}
            </Rows>
          </Fold>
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
          addLabel="Add a page"
          addHint="A title is enough to start. The address is made from the title if you leave it empty."
          labelOf={(f) => `${f.title} · ${STUDY_LABELS[f.study] ?? f.study}`}
          extra={(f) => (
            <>
              <Link
                href={`/admin/pins/${f.slug}`}
                className="inline-flex min-h-9 items-center rounded-full bg-mist px-3.5 font-heading text-[12px] text-ink/80"
              >
                Pin Kit
              </Link>
              <Link
                href={`/p/${f.slug}`}
                className="inline-flex min-h-9 items-center rounded-full bg-mist px-3.5 font-heading text-[12px] text-ink/80"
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
                hint="Small letters, numbers and one dash between words."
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
                hint="Between 3 and 200 characters. The title is used if this is empty."
              />
              <Select
                label="Kind of piece"
                name="study"
                defaultValue={f?.study ?? "calendar"}
                options={Object.keys(STUDY_LABELS)}
                render={(o) => STUDY_LABELS[o] ?? o}
              />
              <Select
                label="Which set it belongs to"
                name="collection_id"
                defaultValue={f?.collection_id ?? ""}
                options={["", ...collections.map((set) => set.id)]}
                render={(id) => collections.find((set) => set.id === id)?.title ?? "The kind decides"}
              />
              <Field
                label="Order"
                name="position"
                type="number"
                defaultValue={String(f?.position ?? 0)}
                hint="Zero comes first. Two pages with the same number: the newest one leads."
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
          addLabel="Add a pick"
          labelOf={(k) => `${k.title} · ${k.category}`}
          renderFields={(k) => (
            <>
              <Field label="Title" name="title" defaultValue={k?.title} required />
              <Field label="Page address" name="slug" defaultValue={k?.slug} />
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
              <Field
                label="Your note"
                name="note"
                defaultValue={k?.note}
                textarea
                required
                hint="One or two lines about why it is on this list."
              />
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
