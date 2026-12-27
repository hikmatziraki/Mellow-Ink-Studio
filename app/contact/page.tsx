import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { CatMark, StarDivider } from "@/components/ink/marks";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to MellowInk Studio about prints, licensing or a broken download.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="wrap max-w-2xl py-12 sm:py-16">
      <p className="type-label type-label-red">say hello</p>
      <h1 className="type-h1 mt-2">Contact</h1>

      <p className="type-body mt-4 max-w-prose">
        Email is the only door I keep open. Write in English or Dari — whichever is easier.
      </p>

      <a
        href={`mailto:${SITE.email}`}
        className="mt-6 inline-block font-heading text-[1.15rem] tracking-[0.01em] text-ink underline decoration-red decoration-1 underline-offset-[6px]"
      >
        {SITE.email}
      </a>

      <StarDivider className="my-8" />

      <div className="space-y-5">
        <div>
          <h2 className="type-h3">A download that won&apos;t open</h2>
          <p className="type-body mt-1">
            Tell me the name of the page and what you see — a blank tab, a spinner, an error. If
            you&apos;re reading this inside the Pinterest app, try the ••• menu and choose{" "}
            <em>Open in browser</em> first; that fixes most of them.
          </p>
        </div>

        <div>
          <h2 className="type-h3">Prints and paper goods</h2>
          <p className="type-body mt-1">
            Questions about paper, size or shipping? Ask before ordering and I&apos;ll answer
            honestly, even if the answer is &ldquo;that size isn&apos;t worth it&rdquo;.
          </p>
        </div>

        <div>
          <h2 className="type-h3">Using the artwork</h2>
          <p className="type-body mt-1">
            Free files are personal use only. For teaching, charity auctions or anything printed to
            sell, write to me — I usually say yes, in writing.
          </p>
        </div>
      </div>

      <p className="type-meta mt-10 flex items-center gap-2 border-t border-ink/10 pt-4">
        <CatMark className="h-4 w-6 text-ink/35" />
        I answer slowly but always — usually within a few days.
      </p>
    </div>
  );
}
