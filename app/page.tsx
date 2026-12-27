import Link from "next/link";
import { SleepingCat } from "@/components/ink/sleeping-cat";
import { TearOffCalendar } from "@/components/ink/tear-off-calendar";
import { ArtPlate } from "@/components/ink/art-plate";
import { SignupSlip } from "@/components/ink/signup-slip";
import { ArrowMark, Tape } from "@/components/ink/marks";
import { getImages } from "@/lib/studio";
import { todayPage } from "@/lib/today";

// The tear-off sheet shows *today*, so this page renders per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const images = await getImages();
  // the three that answer "what is this place": a calendar, a tracker, a print
  const preferred = ["january-2027", "sleeping-cat-tracker", "slow-days-print-set"];
  const freePreview = [
    ...preferred.flatMap((slug) => images.filter((i) => i.slug === slug)),
    ...images.filter((i) => !preferred.includes(i.slug)),
  ].slice(0, 3);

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
            Calendars, trackers, planners, prints and wallpapers — one ink line, all free to print at home.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Link href="/freebies" className="btn btn-red">
              Get a free page
              <ArrowMark className="h-3.5 w-3.5" />
            </Link>
            <Link href="/about" className="btn btn-line">
              About the studio
            </Link>
          </div>

          <p className="mt-6 flex items-center gap-2.5">
            <SleepingCat className="h-9 w-12 shrink-0 text-ink/60" label="Miso, asleep" />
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
            {freePreview.map((item) => (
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

      {/* the whole promise, in one sentence, because it is unusual */}
      <section className="wrap mt-12 border-t border-ink/12 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="max-w-[30rem]">
            <h2 className="type-h2">No shop, no checkout</h2>
            <p className="type-body mt-1.5">
              There is nothing to buy here. Every page — the calendar, the trackers, the prints,
              the stickers, both wallpapers — is free to download and print. If it ever stops being
              free, this line goes away first.
            </p>
          </div>
          <Link
            href="/freebies"
            className="ink-link flex items-center gap-1.5 font-heading text-[0.68rem] tracking-[0.12em] text-ink/70 uppercase"
          >
            All seven pages
            <ArrowMark className="h-3 w-3" />
          </Link>
        </div>
      </section>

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
