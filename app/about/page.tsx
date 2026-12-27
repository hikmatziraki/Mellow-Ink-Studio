import type { Metadata } from "next";
import { SleepingCat } from "@/components/sleeping-cat";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "MellowInk Studio is a one-person illustration brand drawing slow line-art printables, with a sleeping cat as its mascot.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-10 pb-16">
      <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">a one-cat studio</p>
      <h1 className="mt-2 font-heading text-[30px] leading-[1.1] sm:text-[38px]">
        Hello from the desk
      </h1>

      <div className="mt-6 flex items-center gap-4 border-y border-ink/12 py-5">
        <SleepingCat className="h-16 w-16 shrink-0 text-ink/80" />
        <p className="text-[13px] leading-relaxed text-ink/55">
          This is Miso. He is the mascot, the quality control, and the reason most drawings get
          finished in the evening.
        </p>
      </div>

      <div className="mt-6 space-y-4 text-[14.5px] leading-relaxed text-ink/75">
        <p>
          {SITE.name} is a small illustration studio with one pair of hands. I draw with a single
          continuous ink line — no fills, no shading, nowhere to hide a mistake. Most pieces start
          as a warm-up sketch in a planner and end up as a printable or a small print run.
        </p>
        <p>
          The free printables exist because paper is cheap and calendars are expensive. If a page
          helps you slow down for a minute, it did its job. Everything I sell funds the next month
          of paper, ink and cat food.
        </p>
        <p>
          I recommend a few tools and materials on the{" "}
          <a href="/picks" className="ink-link text-ink">
            picks page
          </a>
          . Those are things I genuinely use, and some of the links are affiliate links — see the{" "}
          <a href="/affiliate-disclosure" className="ink-link text-ink">
            disclosure
          </a>
          .
        </p>
      </div>

      <div className="mt-10 border-t border-ink/12 pt-5">
        <p className="font-heading text-[10px] tracking-[0.2em] text-ink/45 uppercase">Say hello</p>
        <p className="mt-2 text-[14px]">
          <a href={`mailto:${SITE.email}`} className="ink-link text-ink">
            {SITE.email}
          </a>
        </p>
        <p className="mt-1 text-[12.5px] text-ink/50">
          I read everything, and reply slowly but always.
        </p>
      </div>
    </div>
  );
}
