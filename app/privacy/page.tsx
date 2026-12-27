import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What MellowInk Studio collects, why, and how to get it deleted.",
  alternates: { canonical: "/privacy" },
};

const updated = "27 December 2026";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-10 pb-16">
      <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">plain words</p>
      <h1 className="mt-2 font-heading text-[30px] leading-[1.1] sm:text-[38px]">Privacy</h1>
      <p className="mt-2 text-[12px] text-ink/45">Last updated {updated}</p>

      <div className="mt-8 space-y-7 text-[14px] leading-relaxed text-ink/75">
        <section>
          <h2 className="font-heading text-[17px] text-ink">What I collect</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>
              <strong>Email address</strong> — only if you tick the consent box on the signup form.
              Used to send the monthly freebie. Never sold, never shared.
            </li>
            <li>
              <strong>Anonymous usage events</strong> — which freebie was downloaded and which shop
              or pick link was clicked. No names, no cookies, no cross-site tracking, no IP stored.
            </li>
            <li>
              <strong>Nothing else.</strong> No advertising pixels, no heatmaps, no session
              recording.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">Why I collect it</h2>
          <p className="mt-2">
            Email: to send you the thing you asked for. Events: to know which freebies are worth
            drawing next month, and which recommendations are useful.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">Where it lives</h2>
          <p className="mt-2">
            Data is stored in Supabase (Postgres) and the site is hosted on Vercel. Both act as
            processors only. Files you download are served from Supabase Storage.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">How long</h2>
          <p className="mt-2">
            Email addresses stay until you unsubscribe. Usage events are kept for 12 months, then
            deleted.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">Your choices</h2>
          <p className="mt-2">
            Every email has a one-click unsubscribe. You can also write to{" "}
            <a className="ink-link text-ink" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>{" "}
            and ask me to delete your address or your events — I&apos;ll do it within 30 days, no
            questions.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">Children</h2>
          <p className="mt-2">
            The site isn&apos;t aimed at children under 13 and I don&apos;t knowingly collect their
            data.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-[17px] text-ink">Affiliate links</h2>
          <p className="mt-2">
            Some outbound links are affiliate links. When you click one, the destination store may
            set its own cookies under its own privacy policy. See the{" "}
            <a className="ink-link text-ink" href="/affiliate-disclosure">
              affiliate disclosure
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
