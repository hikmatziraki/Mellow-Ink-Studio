import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { StarDivider } from "@/components/ink/marks";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What MellowInk Studio collects, why, how long it keeps it, and how to have it deleted.",
  alternates: { canonical: "/privacy" },
};

const updated = "27 December 2026";

export default function PrivacyPage() {
  return (
    <div className="wrap max-w-2xl py-10 sm:py-16">
      <h1 className="type-h1">Privacy</h1>
      <p className="type-meta mt-2">Last updated {updated}</p>

      <StarDivider className="my-8" />

      <div className="space-y-7">
        <section>
          <h2 className="type-h3">What I keep</h2>
          <ul className="mt-2 space-y-1.5 pl-5 text-[0.95rem] leading-relaxed text-ink/70">
            <li className="list-disc">
              <strong className="font-medium text-ink">An email address</strong>, only if you tick
              the consent box. Used for the monthly page, never sold.
            </li>
            <li className="list-disc">
              <strong className="font-medium text-ink">Anonymous events</strong>: which page
              opened, which file was downloaded, which link was clicked, which site or tag sent
              you, the country your network is in, and whether you read it on a phone, a tablet or
              a computer.
            </li>
            <li className="list-disc">
              <strong className="font-medium text-ink">No raw IP address</strong> and no cookies
              for advertising. The country is the two letter code the network reports; the address
              behind it is never read and never written down.
            </li>
            <li className="list-disc">
              <strong className="font-medium text-ink">Nothing else.</strong> No ad pixels, no
              heatmaps, no session recording.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="type-h3">How visitors are counted</h2>
          <p className="type-body mt-1">
            A page counts once when it opens. If the same page is asked for twice within three
            seconds the second one is ignored, so a page that reloads itself does not inflate the
            number. Nothing follows you from one site to another, and no profile is built from a
            visit: the panel says how many, from where, on what, and nothing about who.
          </p>
        </section>

        <section>
          <h2 className="type-h3">Why</h2>
          <p className="type-body mt-1">
            Email: to send the thing you asked for. Events: to know which pages are worth drawing
            next month, and which links are useful to you.
          </p>
        </section>

        <section>
          <h2 className="type-h3">Where it lives</h2>
          <p className="type-body mt-1">
            In Supabase (Postgres) and on Vercel. Both act as processors only. Downloaded files are
            served from Supabase Storage.
          </p>
        </section>

        <section>
          <h2 className="type-h3">How long</h2>
          <p className="type-body mt-1">
            Email addresses stay until you unsubscribe. Event data is deleted after 12 months.
          </p>
        </section>

        <section>
          <h2 className="type-h3">Getting it removed</h2>
          <p className="type-body mt-1">
            Every email has an unsubscribe that takes one tap. For anything else, write to{" "}
            <a className="ink-link text-ink" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>{" "}
            and I will delete it within 30 days, no questions asked.
          </p>
        </section>

        <section>
          <h2 className="type-h3">Children</h2>
          <p className="type-body mt-1">
            The site is not aimed at children under 13, and I do not knowingly collect their data.
          </p>
        </section>

        <section>
          <h2 className="type-h3">Affiliate links</h2>
          <p className="type-body mt-1">
            Some outbound links are affiliate links. Once you click one, the store sets its own
            cookies under its own policy. The{" "}
            <Link className="ink-link text-ink" href="/affiliate-disclosure">
              affiliate disclosure
            </Link>{" "}
            explains what that means in practice.
          </p>
        </section>
      </div>
    </div>
  );
}
