import type { Metadata } from "next";
import Link from "next/link";
import { TrackedLink } from "@/components/tracked-link";
import { ArrowMark, StarDivider, StarMark } from "@/components/ink/marks";
import { getStudioPicks } from "@/lib/studio";
import { AMAZON_DISCLOSURE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Picks — planners, frames & art supplies",
  description:
    "The planners, frames and pens I actually use, with a short honest note on each. Links go straight to the store.",
  alternates: { canonical: "/picks" },
};

const GROUPS = [
  { key: "planner", title: "Planners", note: "where the drawing gets planned" },
  { key: "frame", title: "Frames", note: "thin, warm, quiet on a wall" },
  { key: "supply", title: "Pens & supplies", note: "only what survives my left hand" },
  { key: "other", title: "Small things", note: "desk companions" },
] as const;

export default async function PicksPage() {
  const picks = await getStudioPicks();
  const amazon = picks.some((p) => p.is_amazon);

  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <header>
        <p className="type-label flex items-center gap-2">
          <StarMark className="h-2.5 w-2.5 text-red" />
          honest, unpaid opinions
        </p>
        <h1 className="type-h1 mt-2.5">My picks</h1>
        <p className="type-body mt-3 max-w-xl">
          Things I reach for every week, with a note on why. Every link goes straight to the store —
          no redirects, no link shorteners.
        </p>

        <div className="mt-4 border-l-2 border-red/70 pl-3">
          <p className="text-[0.82rem] leading-relaxed text-ink/65">
            {amazon && <>{AMAZON_DISCLOSURE} </>}
            Some links pay me a small commission; the price you pay is the same.{" "}
            <Link href="/affiliate-disclosure" className="ink-link text-ink">
              Full disclosure
            </Link>
            .
          </p>
        </div>
      </header>

      {GROUPS.map((group) => {
        const items = picks.filter((p) => p.category === group.key);
        if (!items.length) return null;

        return (
          <section key={group.key} className="mt-10">
            <header className="flex items-baseline justify-between gap-4 border-b border-ink/12 pb-2">
              <h2 className="type-h2">{group.title}</h2>
              <span className="type-label hidden sm:inline">{group.note}</span>
            </header>

            <ul>
              {items.map((pick, i) => (
                <li key={pick.id} className="border-b border-ink/8 py-5">
                  <div className="flex items-start gap-4">
                    <span className="font-heading text-[0.7rem] tracking-[0.1em] text-ink/30 tabular-nums pt-1">
                      0{i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h3 className="type-h3">{pick.title}</h3>
                        <TrackedLink
                          href={pick.url}
                          slug={pick.slug}
                          target="_blank"
                          rel="noopener noreferrer nofollow sponsored"
                          className="ink-link flex items-center gap-1 font-heading text-[0.64rem] tracking-[0.14em] text-ink/60 uppercase"
                        >
                          {pick.store ?? "Visit"}
                          <ArrowMark className="h-3 w-3" />
                        </TrackedLink>
                      </div>

                      <p className="margin-note mt-2 max-w-[34rem]">{pick.note}</p>

                      {pick.is_amazon && (
                        <p className="mt-2 text-[0.72rem] leading-relaxed text-ink/55">
                          {AMAZON_DISCLOSURE}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <StarDivider className="mt-10" />
      <p className="type-meta mt-4">
        No link on this page is paid for, and nobody reviews these notes before they go up.
      </p>
    </div>
  );
}
