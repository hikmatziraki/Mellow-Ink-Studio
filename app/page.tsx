import Link from "next/link";
import { TearOffCalendar } from "@/components/ink/tear-off-calendar";
import { SleepingCat } from "@/components/ink/sleeping-cat";
import { ArtPlate } from "@/components/ink/art-plate";
import { SignupSlip } from "@/components/ink/signup-slip";
import { TrackedLink } from "@/components/tracked-link";
import { ArrowMark, CatMark, Tape, WaveDivider } from "@/components/ink/marks";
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
  const shelf = (free.length ? free : images).slice(0, 3);
  const featured = paid[0];
  const picksPreview = picks.slice(0, 3);

  return (
    <>
      {/* ── hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="wrap grid items-start gap-10 pt-10 pb-14 sm:grid-cols-[1.06fr_0.94fr] sm:gap-8 sm:pt-16 sm:pb-20">
          <div className="order-2 sm:order-1 sm:pt-6">
            <h1 className="type-display text-balance">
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

            <p className="type-body mt-5 max-w-[23rem] text-pretty">
              One person, one ink line. Calendars, trackers and wallpapers you can print at home or
              keep on your phone.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href="/freebies" className="btn btn-red">
                Get the free page
                <ArrowMark className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/shop"
                className="ink-link font-heading text-[0.7rem] tracking-[0.14em] text-ink/70 uppercase"
              >
                Shop the prints
              </Link>
            </div>

            <div className="mt-9 flex items-start gap-3 sm:mt-12">
              <SleepingCat className="h-11 w-14 shrink-0 text-ink/60" label="Miso, asleep" />
              <p className="type-note max-w-[13rem] text-ink/70">
                Miso sleeps through most of the work.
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

      {/* ── this month's free page ───────────────────────────────────── */}
      <section className="wrap section pt-0">
        <SectionHead title="This month's page" href="/freebies" linkLabel="All free pages" />

        {heroFree && (
          <div className="mt-6 grid gap-8 sm:grid-cols-[1.2fr_0.8fr] sm:gap-10">
            <figure>
              <Link href={`/p/${heroFree.slug}`} className="block">
                <ArtPlate image={heroFree} ratio="4/5" priority />
              </Link>
              <figcaption className="mt-2.5 border-t border-ink/12 pt-2">
                <span className="type-h3">{heroFree.title}</span>
                <span className="type-meta ml-2">Free PDF, A4 or US Letter</span>
              </figcaption>
              <p className="type-meta mt-1.5 max-w-[27rem]">{heroFree.description}</p>
            </figure>

            <div className="flex flex-col gap-5 sm:pt-1">
              {restFree.map((item) => (
                <figure key={item.id} className="flex gap-4 border-t border-ink/10 pt-4">
                  <Link href={`/p/${item.slug}`} className="w-20 shrink-0 sm:w-24">
                    <ArtPlate image={item} ratio="1/1" />
                  </Link>
                  <figcaption className="min-w-0">
                    <p className="type-h3">{item.title}</p>
                    <p className="type-meta mt-1 line-clamp-2">{item.description}</p>
                  </figcaption>
                </figure>
              ))}

              <p className="type-meta mt-auto flex items-center gap-2 pt-2">
                <CatMark className="h-4 w-6 shrink-0 text-ink/40" />
                No signup, no watermark, nothing to install.
              </p>
            </div>
          </div>
        )}
      </section>

      <WaveDivider className="wrap h-3 w-full text-ink/12" />

      {/* ── the year ─────────────────────────────────────────────────── */}
      <section className="relative bg-cream/70">
        <Tape className="-top-2 left-6 -rotate-6 sm:left-16" />
        <div className="wrap section">
          <SectionHead title="January 2027" href="/freebies" linkLabel="See all twelve" />

          <div className="mt-6 grid gap-4 sm:grid-cols-[1.35fr_1fr] sm:gap-6">
            {shelf[0] && (
              <Link href={`/p/${shelf[0].slug}`} className="block">
                <ArtPlate image={shelf[0]} ratio="4/5" />
                <p className="mt-2 border-t border-ink/10 pt-1.5 text-[0.8rem] text-ink/70">
                  {shelf[0].title}
                </p>
              </Link>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-1 sm:gap-5 sm:pt-1">
              {shelf.slice(1, 3).map((item) => (
                <Link key={item.id} href={`/p/${item.slug}`} className="block">
                  <ArtPlate image={item} ratio="1/1" />
                  <p className="mt-2 border-t border-ink/10 pt-1.5 text-[0.8rem] text-ink/70">
                    {item.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <p className="type-meta mt-5 max-w-md">
            Undated pages, so a missed month still works.
          </p>
        </div>
      </section>

      {/* ── one print from the shop ──────────────────────────────────── */}
      {featured && (
        <section className="section">
          <div className="wrap grid gap-7 sm:grid-cols-2 sm:items-center sm:gap-12">
            <div className="-mx-[var(--gutter)] sm:order-2 sm:mx-0 sm:ml-6">
              <Link href={`/p/${featured.slug}`} className="block">
                <ArtPlate image={featured} ratio="4/5" />
              </Link>
            </div>
            <div className="sm:order-1">
              <h2 className="type-h1">{featured.title}</h2>
              <p className="type-body mt-3 max-w-[24rem]">{featured.description}</p>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                {featured.button_url ? (
                  <TrackedLink
                    href={featured.button_url}
                    slug={featured.slug}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ink"
                  >
                    Buy {featured.price_label ? `for ${featured.price_label}` : "this print"}
                  </TrackedLink>
                ) : (
                  <Link href="/shop" className="btn btn-ink">
                    See it in the shop
                  </Link>
                )}
                <Link href="/shop" className="ink-link font-heading text-[0.7rem] tracking-[0.14em] text-ink/70 uppercase">
                  All prints
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── picks ────────────────────────────────────────────────────── */}
      <section className="wrap section pt-0">
        <SectionHead title="On my desk" href="/picks" linkLabel="All picks" />

        <ul className="mt-2 border-b border-ink/10">
          {picksPreview.map((pick) => (
            <li key={pick.id} className="border-t border-ink/8 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="type-h3">{pick.title}</p>
                <TrackedLink
                  href={pick.url}
                  slug={pick.slug}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  className="ink-link font-heading text-[0.66rem] tracking-[0.14em] text-ink/70 uppercase"
                >
                  {pick.store ?? "View"}
                </TrackedLink>
              </div>
              <p className="type-meta mt-1 max-w-[32rem]">{pick.note}</p>
              {pick.is_amazon && (
                <p className="mt-1.5 text-[0.75rem] leading-relaxed text-ink/65">
                  {AMAZON_DISCLOSURE}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* ── the monthly email ────────────────────────────────────────── */}
      <section className="wrap pb-16">
        <div className="relative mx-auto max-w-xl rotate-[-0.4deg] border border-ink/12 bg-blush/45 px-5 py-7 sm:px-8">
          <Tape className="-top-2.5 right-10 -rotate-3" />
          <h2 className="type-h2">One page a month</h2>
          <p className="type-body mt-2 max-w-md">
            It arrives on the first. One email, nothing else.
          </p>
          <div className="mt-5">
            <SignupSlip />
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink/12 pb-2.5">
      <h2 className="type-h1">{title}</h2>
      <Link
        href={href}
        className="ink-link flex items-center gap-1.5 font-heading text-[0.66rem] tracking-[0.14em] text-ink/70 uppercase"
      >
        {linkLabel}
        <ArrowMark className="h-3 w-3" />
      </Link>
    </header>
  );
}
