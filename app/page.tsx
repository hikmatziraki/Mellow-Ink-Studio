import Link from "next/link";
import { TearOffCalendar } from "@/components/ink/tear-off-calendar";
import { SleepingCat } from "@/components/ink/sleeping-cat";
import { ArtPlate } from "@/components/ink/art-plate";
import { SignupSlip } from "@/components/ink/signup-slip";
import { TrackedLink } from "@/components/tracked-link";
import {
  ArrowMark,
  CatMark,
  DotDivider,
  StarDivider,
  StarMark,
  Tape,
  WaveDivider,
} from "@/components/ink/marks";
import { getImages, getStudioPicks } from "@/lib/studio";
import { todayPage } from "@/lib/today";
import { AMAZON_DISCLOSURE } from "@/lib/site";

// The tear-off sheet shows *today*, so this page renders per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [images, picks] = await Promise.all([getImages(), getStudioPicks()]);

  const free = images.filter((i) => i.type === "free");
  const paid = images.filter((i) => i.type === "paid");
  const heroFree = free.find((i) => i.slug === "january-2027") ?? free[0];
  const restFree = free.filter((i) => i.id !== heroFree?.id).slice(0, 2);
  const featured = paid[0];
  const picksPreview = picks.slice(0, 3);

  return (
    <>
      {/* ── hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">

        <div className="wrap grid items-start gap-10 pt-10 pb-14 sm:grid-cols-[1.06fr_0.94fr] sm:gap-8 sm:pt-16 sm:pb-20">
          <div className="order-2 sm:order-1 sm:pt-6">
            <p className="type-label flex items-center gap-2">
              <StarMark className="h-2.5 w-2.5 text-red" />
              a small illustration studio
            </p>

            <h1 className="type-display mt-3 text-balance">
              Free printables,{" "}
              <span className="relative inline-block whitespace-nowrap">
                drawn by hand
                <svg
                  viewBox="0 0 220 12"
                  preserveAspectRatio="none"
                  aria-hidden
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full text-red"
                >
                  <path
                    d="M2 7.6c38-4.6 82-6 132-4.4 28 .9 54 2.6 84 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>

            <p className="type-body mt-5 max-w-[22rem] text-pretty">
              One sleeping cat, one sheet of paper, and no rush at all. Print the page, or keep it
              on your phone.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href="/freebies" className="btn btn-red">
                Take the free page
                <ArrowMark className="h-3.5 w-3.5" />
              </Link>
              <Link href="/shop" className="ink-link font-heading text-[0.7rem] tracking-[0.14em] text-ink/70 uppercase">
                See the shop
              </Link>
            </div>

            <div className="mt-9 flex items-start gap-3 sm:mt-12">
              <SleepingCat className="h-11 w-14 shrink-0 text-ink/55" label="Miso, asleep" />
              <p className="type-note max-w-[15rem] text-ink/50">
                This is Miso. He naps while I draw, and he has never once approved a revision.
              </p>
            </div>
          </div>

          <div className="relative isolate order-1 flex justify-center sm:order-2 sm:justify-end sm:pt-2">
            {/* a second sheet of paper behind the pad, just off-square */}
            <div
              aria-hidden
              className="absolute inset-x-10 top-6 bottom-2 -z-10 rotate-[2.2deg] bg-blush/45 sm:inset-x-4 sm:top-8"
            />
            <TearOffCalendar today={todayPage()} freebieHref="/freebies" />
          </div>
        </div>
      </section>

      {/* ── free pages ───────────────────────────────────────────────── */}
      <section className="wrap section pt-0">
        <SectionHead
          number="01"
          label="free, always"
          title="This month's page"
          href="/freebies"
          linkLabel="All freebies"
        />

        {heroFree && (
          <div className="mt-7 grid gap-7 sm:grid-cols-[1.15fr_0.85fr] sm:gap-8">
            <figure className="group">
              <Link href="/freebies" className="block">
                <ArtPlate image={heroFree} ratio="4/5" priority />
              </Link>
              <figcaption className="mt-3 flex items-baseline justify-between gap-3 border-t border-ink/12 pt-2.5">
                <span className="type-h3">{heroFree.title}</span>
                <span className="type-label">free · pdf</span>
              </figcaption>
              <p className="type-meta mt-1.5 max-w-[26rem]">{heroFree.description}</p>
            </figure>

            <div className="flex flex-col gap-6">
              {restFree.map((item) => (
                <figure key={item.id} className="flex gap-4">
                  <Link href="/freebies" className="w-24 shrink-0 sm:w-28">
                    <ArtPlate image={item} ratio="1/1" />
                  </Link>
                  <figcaption className="min-w-0 pt-0.5">
                    <span className="type-label text-red">free</span>
                    <p className="type-h3 mt-0.5">{item.title}</p>
                    <p className="type-meta mt-1 line-clamp-2">{item.description}</p>
                  </figcaption>
                </figure>
              ))}

              <div className="mt-auto hidden border-t border-ink/10 pt-3 sm:block">
                <p className="type-meta flex items-center gap-2">
                  <CatMark className="h-4 w-6 text-ink/35" />
                  Printed at 100% on A4 or US Letter. No signup, no watermark.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      <WaveDivider className="wrap h-3 w-full text-ink/12" />

      {/* ── the collection ───────────────────────────────────────────── */}
      <section className="relative bg-cream/70">
        <Tape className="-top-2 left-6 -rotate-6 sm:left-16" />
        <div className="wrap section">
          <SectionHead
            number="02"
            label="the collection"
            title="January 2027 — a year of small pages"
            href="/freebies"
            linkLabel="See the pages"
          />
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
            {(free.length ? free : images).slice(0, 4).map((item, i) => (
              <Link
                key={item.id}
                href="/freebies"
                className={`group block ${i % 3 === 1 ? "sm:mt-5" : ""} ${i === 2 ? "mt-4 sm:mt-0" : ""}`}
              >
                <ArtPlate image={item} ratio={i === 0 ? "4/5" : "1/1"} />
                <p className="mt-2 border-t border-ink/10 pt-1.5 text-[0.72rem] text-ink/55">
                  {item.title}
                </p>
              </Link>
            ))}
          </div>
          <p className="type-meta mt-6 max-w-md">
            Twelve undated pages on the same warm stock, so a missed month is not a wasted sheet.
          </p>
        </div>
      </section>

      {/* ── featured product ─────────────────────────────────────────── */}
      {featured && (
        <section className="section">
          <div className="wrap grid gap-7 sm:grid-cols-2 sm:items-center sm:gap-12">
            <div className="-mx-[var(--gutter)] sm:order-2 sm:mx-0 sm:ml-6">
              <ArtPlate image={featured} ratio="4/5" className="shadow-[0_20px_40px_-30px_rgba(21,19,24,.6)]" />
            </div>
            <div className="sm:order-1">
              <p className="type-label flex items-center gap-2">
                <StarMark className="h-2.5 w-2.5 text-red" />
                03 — from the shop
              </p>
              <h2 className="type-h1 mt-2">{featured.title}</h2>
              <p className="type-body mt-3 max-w-[24rem]">{featured.description}</p>

              <p className="margin-note mt-5 max-w-[22rem]">
                Printed on 300 gsm cotton, packed flat between two boards. I sign the back of the
                top sheet.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                {featured.button_url ? (
                  <TrackedLink
                    href={featured.button_url}
                    slug={featured.slug}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ink"
                  >
                    Buy — {featured.price_label}
                  </TrackedLink>
                ) : (
                  <Link href="/shop" className="btn btn-ink">
                    In the shop
                  </Link>
                )}
                {featured.price_label && featured.button_url && (
                  <span className="font-heading text-[0.9rem] tabular-nums text-ink/60">
                    {featured.price_label}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── picks ────────────────────────────────────────────────────── */}
      <section className="wrap section pt-0">
        <SectionHead
          number="04"
          label="things I actually use"
          title="Three things on my desk"
          href="/picks"
          linkLabel="All picks"
        />

        <ul className="mt-4 border-b border-ink/10">
          {picksPreview.map((pick, i) => (
            <li key={pick.id} className="index-row grid-cols-[1.75rem_1fr] items-start">
              <span className="num pt-1">0{i + 1}</span>
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="type-h3">{pick.title}</p>
                  <TrackedLink
                    href={pick.url}
                    slug={pick.slug}
                    target="_blank"
                    rel="noopener noreferrer nofollow sponsored"
                    className="ink-link font-heading text-[0.64rem] tracking-[0.14em] text-ink/60 uppercase"
                  >
                    {pick.store ?? "View"}
                  </TrackedLink>
                </div>
                <p className="type-meta mt-1 max-w-[30rem]">{pick.note}</p>
                {pick.is_amazon && (
                  <p className="mt-1.5 text-[0.72rem] leading-relaxed text-ink/55">
                    {AMAZON_DISCLOSURE}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ── signup slip ──────────────────────────────────────────────── */}
      <section className="wrap pb-16">
        <div className="relative mx-auto max-w-xl rotate-[-0.4deg] border border-ink/12 bg-blush/45 px-5 py-7 sm:px-8">
          <Tape className="-top-2.5 right-10 -rotate-3" />
          <StarDivider className="mb-5" />
          <h2 className="type-h2">One page, once a month</h2>
          <p className="type-body mt-2 max-w-md text-ink/70">
            The new calendar page arrives on the first of the month. Nothing else, and you can leave
            any time.
          </p>
          <div className="mt-5">
            <SignupSlip />
          </div>
          <DotDivider className="mt-5" />
        </div>
      </section>
    </>
  );
}

function SectionHead({
  number,
  label,
  title,
  href,
  linkLabel,
}: {
  number: string;
  label: string;
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-ink/10 pb-3">
      <div>
        <p className="type-label flex items-center gap-2">
          <span className="tabular-nums text-ink/35">{number}</span>
          <span aria-hidden className="h-px w-4 bg-ink/20" />
          {label}
        </p>
        <h2 className="type-h1 mt-1.5">{title}</h2>
      </div>
      <Link
        href={href}
        className="ink-link flex items-center gap-1.5 font-heading text-[0.66rem] tracking-[0.14em] text-ink/55 uppercase"
      >
        {linkLabel}
        <ArrowMark className="h-3 w-3" />
      </Link>
    </header>
  );
}
