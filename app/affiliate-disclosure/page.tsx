import type { Metadata } from "next";
import { AMAZON_DISCLOSURE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Affiliate disclosure",
  description:
    "How affiliate links work on MellowInk Studio, and why they never change which products I recommend.",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliatePage() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-10 pb-16">
      <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">small print, big picture</p>
      <h1 className="mt-2 font-heading text-[30px] leading-[1.1] sm:text-[38px]">
        Affiliate disclosure
      </h1>

      <div className="mt-7 space-y-6 text-[14px] leading-relaxed text-ink/75">
        <p className="rounded-lg border border-ink/12 bg-blush/35 px-4 py-3 font-heading text-[13px] text-ink">
          {AMAZON_DISCLOSURE}
        </p>

        <section>
          <h2 className="font-heading text-[17px] text-ink">What this means</h2>
          <p className="mt-2">
            On the picks page I link to planners, frames and art supplies I use myself. Some of
            those links are affiliate links: if you buy through one, the store pays me a small
            commission. The price you pay is exactly the same.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">What it never means</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Nobody pays me to recommend a product, and nobody reviews these notes before they go up.</li>
            <li>Products I no longer use get removed, affiliate link or not.</li>
            <li>I never list something only because it pays more.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">How the links work</h2>
          <p className="mt-2">
            Every link goes directly to the store&apos;s own product page. There are no redirect
            domains, no link shorteners and no intermediate tracking pages on this site. When a
            link is an affiliate link it is marked <code className="rounded bg-ink/5 px-1 py-0.5 text-[12px]">rel=&quot;sponsored&quot;</code> in
            the page source, and links to other shops are marked as affiliate links next to the
            item.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">My own products</h2>
          <p className="mt-2">
            Prints, stickers and digital goods sold by MellowInk Studio are mine. Those links are
            not affiliate links, and buying them just pays for the next batch of paper.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">Questions</h2>
          <p className="mt-2">
            Ask me anything about a recommendation — I&apos;ll tell you honestly whether I still use
            it.
          </p>
        </section>
      </div>
    </div>
  );
}
