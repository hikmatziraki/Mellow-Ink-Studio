import type { Metadata } from "next";
import Link from "next/link";
import { StarDivider } from "@/components/ink/marks";

export const metadata: Metadata = {
  title: "Licence",
  description:
    "Free MellowInk files are for personal use only. Print them, gift them, don't resell them.",
  alternates: { canonical: "/license" },
};

export default function LicensePage() {
  return (
    <div className="wrap max-w-2xl py-12 sm:py-16">
      <h1 className="type-h1">Licence</h1>

      <p className="type-body mt-4 max-w-prose">
        Free files are for personal use only. That covers a lot more than it sounds like.
      </p>

      <StarDivider className="my-8" />

      <div className="space-y-6">
        <section>
          <h2 className="type-h3">Yes, please</h2>
          <ul className="mt-2 space-y-1.5 pl-5 text-[0.95rem] leading-relaxed text-ink/70">
            <li className="list-disc">Print as many copies as you like for yourself.</li>
            <li className="list-disc">Print one as a gift for a friend or a student.</li>
            <li className="list-disc">Use a page in your own journal, planner or scrapbook.</li>
            <li className="list-disc">Set one as your phone or desktop wallpaper.</li>
            <li className="list-disc">Share a link to the page with anyone.</li>
          </ul>
        </section>

        <section>
          <h2 className="type-h3">No, thank you</h2>
          <ul className="mt-2 space-y-1.5 pl-5 text-[0.95rem] leading-relaxed text-ink/70">
            <li className="list-disc">Reselling the files, printed or digital.</li>
            <li className="list-disc">Sharing the files on another site, in a drive or in an app.</li>
            <li className="list-disc">Using them in a product you sell, or in a logo.</li>
            <li className="list-disc">Claiming the artwork as your own.</li>
            <li className="list-disc">Feeding them into an image generator.</li>
          </ul>
        </section>

        <section>
          <h2 className="type-h3">Printing them yourself</h2>
          <p className="type-body mt-1">
            You may print as many copies as you like for your own home, your own classroom or as a
            gift. Because the files are free, nothing here is sold: there is no order, no shipping
            and no return. Commercial use of any artwork needs a written licence.{" "}
            <Link href="/contact" className="ink-link text-ink">
              write to me
            </Link>{" "}
            and we&apos;ll keep it short.
          </p>
        </section>

        <section>
          <h2 className="type-h3">Not sure?</h2>
          <p className="type-body mt-1">
            Ask first. I would rather answer a question than send a firm email.
          </p>
        </section>
      </div>
    </div>
  );
}
