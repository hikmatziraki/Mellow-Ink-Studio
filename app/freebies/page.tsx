import type { Metadata } from "next";
import { FreebieCard, SectionHead } from "@/components/cards";
import { getFreebies } from "@/lib/content";

export const metadata: Metadata = {
  title: "Freebies — calendars & wallpapers",
  description:
    "Free line-art printables: tear-off calendar pages, habit trackers and phone wallpapers. Download instantly, no email required.",
  alternates: { canonical: "/freebies" },
};

export default async function FreebiesPage() {
  const freebies = await getFreebies();
  const calendars = freebies.filter((f) => f.kind !== "wallpaper");
  const wallpapers = freebies.filter((f) => f.kind === "wallpaper");

  return (
    <div className="mx-auto max-w-5xl px-5 pt-10 pb-16">
      <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">no signup · no catch</p>
      <h1 className="mt-2 max-w-2xl font-heading text-[30px] leading-[1.1] sm:text-[38px]">
        Free pages to print or save
      </h1>
      <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-ink/65">
        Everything here is drawn by me and free for personal use. Print on A4 or US Letter at 100%
        scale — no margins needed.
      </p>

      <section className="mt-10">
        <SectionHead eyebrow="print & tear" title="Calendar pages" />
        {calendars.length === 0 ? (
          <p className="text-[13px] text-ink/50">The next calendar page is being drawn.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3">
            {calendars.map((f) => (
              <FreebieCard key={f.id} item={f} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-14">
        <SectionHead eyebrow="for your screen" title="Wallpapers" />
        {wallpapers.length === 0 ? (
          <p className="text-[13px] text-ink/50">Wallpapers are on their way.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4">
            {wallpapers.map((f) => (
              <FreebieCard key={f.id} item={f} />
            ))}
          </div>
        )}
      </section>

      <p className="mt-12 max-w-prose border-t border-ink/12 pt-5 text-[12px] leading-relaxed text-ink/50">
        Personal use only — please don&apos;t resell or re-upload the files. Sharing a link to this
        page is lovely. Printing tip: choose &ldquo;actual size&rdquo; rather than &ldquo;fit to
        page&rdquo; so the calendar stays true to the tear line.
      </p>
    </div>
  );
}
