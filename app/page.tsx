import Link from "next/link";
import { TearOffCalendar } from "@/components/ink/tear-off-calendar";
import { SleepingCat } from "@/components/ink/sleeping-cat";
import { ArtPlate } from "@/components/ink/art-plate";
import { SignupSlip } from "@/components/ink/signup-slip";
import { ArrowMark, Tape } from "@/components/ink/marks";
import { getImages } from "@/lib/studio";
import { todayPage } from "@/lib/today";

// The tear-off sheet shows *today*, so this page renders per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const images = await getImages();
  const free = images.filter((i) => i.type === "free");
  const paid = images.filter((i) => i.type === "paid");
  const freePreview = free.slice(0, 3);
  const featured = paid[0];
  const order: Record<string, number> = { calendar: 0, tracker: 1, wallpaper: 2 };

  return (
    <>
      {/* what this is, and the one thing to click */}
      <section className="wrap grid items-center gap-10 pt-10 pb-14 sm:grid-cols-[1.02fr_0.98fr] sm:gap-10 sm:pt-14 sm:pb-20">
        <div className="order-2 sm:order-1">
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

          <p className="type-body mt-4 max-w-[24rem]">
            Calendars, trackers and wallpapers in one ink line. Free to print at home.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Link href="/freebies" className="btn btn-red">
              Get a free page
              <ArrowMark className="h-3.5 w-3.5" />
            </Link>
            <Link href="/shop" className="btn btn-line">
              Shop prints
            </Link>
          </div>

          <p className="mt-6 flex items-center gap-2.5">
            <SleepingCat className="h-8 w-10 shrink-0 text-ink/60" label="Miso, asleep" />
            <span className="type-note text-ink/70">Miso sleeps through most of the work.</span>
          </p>
        </div>

        <div className="relative isolate order-1 flex justify-center sm:order-2 sm:justify-end">
          <div
            aria-hidden
            className="absolute inset-x-10 top-6 bottom-2 -z-10 rotate-[2.2deg] bg-blush/45 sm:inset-x-4 sm:top-8"
          />
          <TearOffCalendar today={todayPage()} freebieHref="/freebies" />
        </div>
      </section>

      {/* the free pages, three of them, nothing else to decide */}
      {freePreview.length > 0 && (
        <section className="wrap border-t border-ink/12 pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="type-h2">Free pages</h2>
            <Link
              href="/freebies"
              className="ink-link flex items-center gap-1.5 font-heading text-[0.68rem] tracking-[0.12em] text-ink/70 uppercase"
            >
              See all
              <ArrowMark className="h-3 w-3" />
            </Link>
          </div>

          <ul className="mt-5 grid grid-cols-3 gap-3 sm:gap-6">
            {[...freePreview]
              .sort((a, b) => (order[a.study] ?? 9) - (order[b.study] ?? 9))
              .map((item) => (
                <li key={item.id}>
                  <Link href={`/p/${item.slug}`} className="group block">
                    <ArtPlate image={item} ratio="1/1" />
                    <p className="mt-2 text-[0.9rem] leading-snug text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[0.78rem] text-ink/70">Free</p>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}

      {/* one print, then out */}
      {featured && (
        <section className="wrap mt-12 border-t border-ink/12 pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="type-h2">From the shop</h2>
            <Link
              href="/shop"
              className="ink-link flex items-center gap-1.5 font-heading text-[0.68rem] tracking-[0.12em] text-ink/70 uppercase"
            >
              All prints
              <ArrowMark className="h-3 w-3" />
            </Link>
          </div>

          <div className="mt-5 flex items-center gap-4 sm:gap-6">
            <Link href={`/p/${featured.slug}`} className="w-28 shrink-0 sm:w-40">
              <ArtPlate image={featured} ratio="4/5" />
            </Link>
            <div className="min-w-0">
              <Link href={`/p/${featured.slug}`} className="ink-link text-ink">
                <span className="type-h3">{featured.title}</span>
              </Link>
              <p className="type-meta mt-1.5 max-w-[26rem]">{featured.description}</p>
              <p className="mt-1.5 text-[0.9rem] text-ink/70">{featured.price_label ?? "Price on request"}</p>
              <Link href={`/p/${featured.slug}`} className="btn btn-ink mt-3">
                See the print
                <ArrowMark className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* one email a month, plainly stated */}
      <section className="wrap mt-12">
        <div className="relative border border-ink/12 bg-blush/45 px-5 py-6 sm:px-7">
          <Tape className="-top-2.5 right-10 -rotate-3" />
          <h2 className="type-h2">One page a month</h2>
          <p className="type-body mt-1.5">It arrives on the first. One email, nothing else.</p>
          <div className="mt-4">
            <SignupSlip />
          </div>
        </div>
      </section>
    </>
  );
}
