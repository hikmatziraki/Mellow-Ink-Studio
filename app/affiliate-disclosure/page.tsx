import type { Metadata } from "next";
import Link from "next/link";
import { AMAZON_DISCLOSURE } from "@/lib/site";
import { StarDivider } from "@/components/ink/marks";

export const metadata: Metadata = {
  title: "Affiliate disclosure",
  description:
    "How affiliate links work on MellowInk Studio, and why they never change which products I recommend.",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliatePage() {
  return (
    <div className="wrap max-w-2xl py-10 sm:py-16">
      <p className="type-label type-label-red">small print</p>
      <h1 className="type-h1 mt-2">Affiliate disclosure</h1>

      <p className="mt-6 border-l-2 border-red pl-3 font-heading text-[0.95rem] leading-relaxed text-ink">
        {AMAZON_DISCLOSURE}
      </p>

      <StarDivider className="my-8" />

      <div className="space-y-6">
        <section>
          <h2 className="type-h3">What that means</h2>
          <p className="type-body mt-1">
            On the{" "}
            <Link href="/picks" className="ink-link text-ink">
              picks page
            </Link>{" "}
            I link to planners, frames and pens I use myself. Some of those links are affiliate
            links: if you buy through one, the store pays me a small commission. You pay the same
            price either way.
          </p>
        </section>

        <section>
          <h2 className="type-h3">What it never means</h2>
          <ul className="mt-2 space-y-1.5 pl-5 text-[0.95rem] leading-relaxed text-ink/70">
            <li className="list-disc">Nobody pays to be recommended, and nobody reviews my notes.</li>
            <li className="list-disc">Anything I stop using is removed, link or no link.</li>
            <li className="list-disc">A higher commission never moves a product up the page.</li>
            <li className="list-disc">
              No Amazon photographs, prices or star ratings appear on this site.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="type-h3">How the links behave</h2>
          <p className="type-body mt-1">
            Every link goes directly to the store&apos;s own product page. There are no redirect
            domains and no link shorteners on this site. Affiliate links are marked{" "}
            <code className="rounded-[3px] bg-ink/5 px-1 py-0.5 text-[0.8rem]">rel=&quot;sponsored&quot;</code>{" "}
            in the page source, and the disclosure sits next to them.
          </p>
        </section>

        <section>
          <h2 className="type-h3">My own work</h2>
          <p className="type-body mt-1">
            Prints and paper goods sold here are mine. Those links are not affiliate links — buying
            one pays for the next batch of paper.
          </p>
        </section>
      </div>
    </div>
  );
}
