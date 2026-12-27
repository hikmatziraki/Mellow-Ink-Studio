import type { Metadata } from "next";
import Link from "next/link";
import { SleepingCat } from "@/components/ink/sleeping-cat";
import { Tape, StarMark, WaveDivider, CatMark } from "@/components/ink/marks";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About the studio",
  description:
    "MellowInk Studio is one pair of hands drawing slow line-art printables, with a sleeping cat for a mascot.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="wrap max-w-2xl py-10 sm:py-16">
      <p className="type-label flex items-center gap-2">
        <StarMark className="h-2.5 w-2.5 text-red" />
        a one-cat studio
      </p>
      <h1 className="type-h1 mt-2.5">Hello from the desk</h1>

      {/* the mascot, pinned to the page like a print on a wall */}
      <figure className="relative mt-8 rotate-[-1.2deg] border border-ink/10 bg-cream/60 p-4">
        <Tape className="-top-2.5 left-8 -rotate-6" />
        <div className="flex items-center gap-5">
          <SleepingCat className="h-20 w-24 shrink-0 text-ink/75" />
          <figcaption className="type-note text-ink/60">
            Miso — mascot, quality control, and the reason most drawings get finished in the
            evening.
          </figcaption>
        </div>
      </figure>

      <div className="mt-8 space-y-4">
        <p className="type-body">
          {SITE.name} is a small illustration studio with one pair of hands. I draw with a single
          continuous ink line — no fills, no shading, nowhere to hide a mistake. Most pieces start
          as a warm-up sketch in a planner and end up as a printable or a very small print run.
        </p>
        <p className="type-body">
          The free pages exist because paper is cheap and calendars are expensive. If one of them
          helps you slow down for a minute, it did its job. What I sell pays for the next batch of
          paper, the ink, and the cat food.
        </p>
        <p className="type-body">
          I recommend a few tools on the{" "}
          <Link href="/picks" className="ink-link text-ink">
            picks page
          </Link>{" "}
          — things I genuinely use. Some of those links pay a small commission; the{" "}
          <Link href="/affiliate-disclosure" className="ink-link text-ink">
            disclosure
          </Link>{" "}
          says it plainly.
        </p>
      </div>

      <WaveDivider className="my-9 h-3 w-full text-ink/15" />

      <div className="space-y-5">
        <div>
          <h2 className="type-h3">How a page gets made</h2>
          <p className="type-body mt-1">
            Thumbnail in pencil, then one pass in ink — the line is never repaired. Scanned at 600
            dpi, cleaned of dust, and set on the same warm paper for every sheet, so a set of twelve
            looks like it came from one block.
          </p>
        </div>
        <div>
          <h2 className="type-h3">Printing at home</h2>
          <p className="type-body mt-1">
            Use 100% scale rather than &ldquo;fit to page&rdquo;, and a slightly heavier stock if
            your printer handles it. The tear line on the calendar is designed to fold cleanly on
            ordinary 120 gsm paper.
          </p>
        </div>
      </div>

      <div className="mt-10 border-t border-ink/10 pt-5">
        <p className="type-label">Say hello</p>
        <a href={`mailto:${SITE.email}`} className="ink-link mt-1.5 inline-block text-[0.95rem] text-ink">
          {SITE.email}
        </a>
        <p className="type-meta mt-2">I answer slowly but always — usually within a few days.</p>
      </div>

      <p className="type-meta mt-8 flex items-center gap-2">
        <CatMark className="h-4 w-6 text-ink/30" />
        Drawn and printed in one small room.
      </p>
    </div>
  );
}
