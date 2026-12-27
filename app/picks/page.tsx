import type { Metadata } from "next";
import Link from "next/link";
import { TrackedLink } from "@/components/tracked-link";
import { ArrowMark } from "@/components/ink/marks";
import { getStudioPicks } from "@/lib/studio";
import { AMAZON_DISCLOSURE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Picks: planners, frames and art supplies",
  description:
    "The planners, frames and pens MellowInk Studio uses, with a short note on each. Links go straight to the store.",
  alternates: { canonical: "/picks" },
};

const GROUPS = [
  { key: "planner", title: "Planners" },
  { key: "frame", title: "Frames" },
  { key: "supply", title: "Pens and supplies" },
  { key: "other", title: "Small things" },
] as const;

export default async function PicksPage() {
  const picks = await getStudioPicks();
  const amazon = picks.some((p) => p.is_amazon);

  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <header>
        <h1 className="type-h1">My picks</h1>
        <p className="type-body mt-3 max-w-xl">
          Things I reach for every week, with a note on why. Every link goes straight to the store,
          with no redirects and no link shorteners.
        </p>

        {picks.length > 0 && (
        <div className="notice mt-4">
          <p className="text-[0.86rem] leading-relaxed text-ink/75">
            {amazon && `${AMAZON_DISCLOSURE} `}
            Some links pay me a small commission, and the price you pay stays the same. Nobody pays
            to be listed here.{" "}
            <Link href="/affiliate-disclosure" className="ink-link text-ink">
              Full disclosure
            </Link>
            .
          </p>
        </div>
        )}
      </header>

      {GROUPS.map((group) => {
        const items = picks.filter((p) => p.category === group.key);
        if (!items.length) return null;

        return (
          <section key={group.key} className="mt-9">
            <h2 className="type-h2 border-b border-ink/12 pb-2">{group.title}</h2>

            <ul>
              {items.map((pick) => (
                <li key={pick.id} className="border-b border-ink/8 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="type-h3">{pick.title}</h3>
                    <TrackedLink
                      href={pick.url}
                      slug={pick.slug}
                      target="_blank"
                      rel="noopener noreferrer nofollow sponsored"
                      className="ink-link flex items-center gap-1 font-heading text-[0.66rem] tracking-[0.14em] text-ink/70 uppercase"
                    >
                      {pick.store ?? "Visit the store"}
                      <ArrowMark className="h-3 w-3" />
                    </TrackedLink>
                  </div>

                  <p className="type-body mt-1.5 max-w-[34rem]">{pick.note}</p>

                  {pick.is_amazon && (
                    <p className="mt-1.5 text-[0.75rem] leading-relaxed text-ink/65">
                      {AMAZON_DISCLOSURE}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {picks.length === 0 && (
        <div className="mt-9 border-t border-ink/12 pt-6">
          <h2 className="type-h2">Nothing here yet</h2>
          <p className="type-body mt-2 max-w-[32rem]">
            This list is being rebuilt, and an empty page is more honest than a link to something I
            haven&apos;t used. If you want to know which paper, pen or frame I actually reach for,
            ask me and I&apos;ll answer in a sentence.
          </p>
          <Link href="/contact" className="btn btn-line mt-4">
            Write to me
            <ArrowMark className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {picks.length > 0 && (
        <p className="type-meta mt-8">
          Anything I stop using comes off this page, link or no link.
        </p>
      )}
    </div>
  );
}
