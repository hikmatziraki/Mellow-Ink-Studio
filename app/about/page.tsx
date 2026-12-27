import type { Metadata } from "next";
import Link from "next/link";
import { SleepingCat } from "@/components/ink/sleeping-cat";
import { Tape, CatMark, WaveDivider } from "@/components/ink/marks";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About the studio",
  description:
    "MellowInk Studio is one person drawing slow line-art printables and small paper goods.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="wrap max-w-2xl py-10 sm:py-16">
      <h1 className="type-h1">About the studio</h1>

      {/* the mascot, pinned to the page like a print on a wall */}
      <figure className="relative mt-7 rotate-[-1.2deg] border border-ink/10 bg-cream/60 p-4">
        <Tape className="-top-2.5 left-8 -rotate-6" />
        <div className="flex items-center gap-5">
          <SleepingCat className="h-20 w-24 shrink-0 text-ink/75" />
          <figcaption className="type-note text-ink/70">Miso, who sleeps through the work.</figcaption>
        </div>
      </figure>

      <div className="mt-7 space-y-4">
        <p className="type-body">
          MellowInk is one person drawing, with a cat asleep beside the desk. The work is line art: a
          single continuous stroke, no fills and no shading, which leaves nowhere to hide a wobble.
        </p>
        <p className="type-body">
          The free pages exist because paper is cheap and planners are not. If one of them slows your
          morning down for a minute, it did its job. The prints pay for the next batch of paper and
          the ink.
        </p>
        <p className="type-body">
          A few of the tools I use are on the{" "}
          <Link href="/picks" className="ink-link text-ink">
            picks page
          </Link>
          . Some of those links pay a small commission, which the{" "}
          <Link href="/affiliate-disclosure" className="ink-link text-ink">
            disclosure
          </Link>{" "}
          spells out.
        </p>
      </div>

      <WaveDivider className="my-8 h-3 w-full text-ink/15" />

      <div className="space-y-5">
        <div>
          <h2 className="type-h3">Printing at home</h2>
          <p className="type-body mt-1">
            Print at 100% rather than &ldquo;fit to page&rdquo;, and use the heaviest paper your
            printer will take. The tear line on the calendar is set up to fold cleanly on ordinary
            120 gsm paper.
          </p>
        </div>
        <div>
          <h2 className="type-h3">Using the artwork</h2>
          <p className="type-body mt-1">
            Free files are for personal use. Teaching, charity auctions and anything printed to sell
            need a written licence, which is usually a short conversation. The{" "}
            <Link href="/license" className="ink-link text-ink">
              licence page
            </Link>{" "}
            has the details.
          </p>
        </div>
      </div>

      <div className="mt-9 border-t border-ink/12 pt-5">
        <h2 className="type-h3">Write to me</h2>
        <a
          href={`mailto:${SITE.email}`}
          className="ink-link mt-1.5 inline-block text-[1rem] text-ink"
        >
          {SITE.email}
        </a>
        <p className="type-meta mt-1.5">Questions about paper, sizes or a download that won&apos;t open.</p>
      </div>

      <p className="type-meta mt-8 flex items-center gap-2">
        <CatMark className="h-4 w-6 text-ink/35" />
        Drawn and printed in one small room.
      </p>
    </div>
  );
}
