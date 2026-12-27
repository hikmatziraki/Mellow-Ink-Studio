import type { Metadata } from "next";
import Link from "next/link";
import { PickCard } from "@/components/cards";
import { getPicks } from "@/lib/content";
import { AMAZON_DISCLOSURE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Picks — planners, frames & art supplies",
  description:
    "The planners, frames and art supplies I actually use, with a short honest note on each. Links go straight to the store.",
  alternates: { canonical: "/picks" },
};

const GROUPS = [
  { key: "planner", label: "Planners", blurb: "Where the drawing gets planned." },
  { key: "frame", label: "Frames", blurb: "Thin, warm, and quiet on the wall." },
  { key: "supply", label: "Art supplies", blurb: "Only the pens that survive my left hand." },
  { key: "other", label: "Other small things", blurb: "Desk companions." },
] as const;

export default async function PicksPage() {
  const picks = await getPicks();

  return (
    <div className="mx-auto max-w-3xl px-5 pt-10 pb-16">
      <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">honest, unpaid opinions</p>
      <h1 className="mt-2 font-heading text-[30px] leading-[1.1] sm:text-[38px]">My picks</h1>
      <p className="mt-3 text-[14.5px] leading-relaxed text-ink/65">
        A short list of things I reach for every week. Every link goes directly to the store — no
        redirects, no shorteners. Some links are affiliate links; they cost you nothing.
      </p>
      <p className="mt-3 rounded-lg border border-ink/12 bg-blush/35 px-3.5 py-2.5 text-[12px] leading-relaxed text-ink/65">
        {AMAZON_DISCLOSURE} See the{" "}
        <Link href="/affiliate-disclosure" className="ink-link text-ink">
          affiliate disclosure
        </Link>
        .
      </p>

      {picks.length === 0 && (
        <p className="mt-10 border-t border-ink/12 pt-4 text-[13px] text-ink/55">
          The list is being rewritten. Check back soon.
        </p>
      )}

      {GROUPS.map((group) => {
        const items = picks.filter((p) => p.category === group.key);
        if (!items.length) return null;
        return (
          <section key={group.key} className="mt-10">
            <div className="flex items-baseline justify-between">
              <h2 className="font-heading text-[18px]">{group.label}</h2>
              <span className="text-[11px] text-ink/40">{group.blurb}</span>
            </div>
            <div className="mt-2">
              {items.map((p) => (
                <PickCard key={p.id} item={p} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
