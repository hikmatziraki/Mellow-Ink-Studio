import type { Metadata } from "next";
import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { ArrowMark, CatMark, StarMark, WaveDivider } from "@/components/ink/marks";
import { getImages } from "@/lib/studio";
import { publicFileUrl } from "@/lib/content";

export const metadata: Metadata = {
  title: "Freebies — calendars, trackers & wallpapers",
  description:
    "Free line-art printables from MellowInk Studio: the January 2027 tear-off calendar, habit trackers and phone wallpapers. No signup, personal use only.",
  alternates: { canonical: "/freebies" },
};

export default async function FreebiesPage() {
  const images = await getImages();
  const free = images.filter((i) => i.type === "free");
  const calendars = free.filter((i) => i.study === "calendar" || i.study === "tracker");
  const wallpapers = free.filter((i) => i.study === "wallpaper");

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-xl">
        <p className="type-label flex items-center gap-2">
          <StarMark className="h-2.5 w-2.5 text-red" />
          free, and staying free
        </p>
        <h1 className="type-h1 mt-2.5">Pages to print or keep</h1>
        <p className="type-body mt-3">
          Everything here is drawn by hand and free for personal use. Print at 100% on A4 or US
          Letter — no margins, no signup, no watermark.
        </p>
      </header>

      <section className="mt-10">
        <SubHead number="01" title="For the wall" note="print & tear" />
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          {calendars.map((item, i) => (
            <FreebieRow key={item.id} item={item} large={i === 0} />
          ))}
        </div>
      </section>

      <WaveDivider className="my-10 h-3 w-full text-ink/12" />

      <section>
        <SubHead number="02" title="For your phone" note="save to photos" />
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {wallpapers.map((item) => (
            <figure key={item.id}>
              <ArtPlate image={item} ratio="9/16" />
              <figcaption className="mt-2 border-t border-ink/10 pt-1.5">
                <p className="type-h3">{item.title}</p>
                <p className="type-meta mt-0.5">{item.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="mt-12 border-t border-ink/12 pt-5">
        <p className="type-meta flex items-start gap-2">
          <CatMark className="mt-0.5 h-4 w-6 shrink-0 text-ink/35" />
          <span>
            Personal use only — please don&apos;t resell or re-upload the files. Sharing a link to
            this page is lovely. Printing tip: choose &ldquo;actual size&rdquo; rather than
            &ldquo;fit to page&rdquo;, so the tear line stays true.{" "}
            <Link href="/license" className="ink-link text-ink/70">
              Read the licence
            </Link>
            .
          </span>
        </p>
      </div>
    </div>
  );
}

function FreebieRow({
  item,
  large,
}: {
  item: Awaited<ReturnType<typeof getImages>>[number];
  large?: boolean;
}) {
  const file = publicFileUrl(null);

  return (
    <figure className="flex flex-col">
      <ArtPlate image={item} ratio={large ? "4/5" : "1/1"} priority={large} />
      <figcaption className="mt-2.5 flex flex-1 flex-col border-t border-ink/10 pt-2">
        <div className="flex items-baseline justify-between gap-3">
          <p className="type-h3">{item.title}</p>
          <span className="type-label shrink-0 text-red">free</span>
        </div>
        <p className="type-meta mt-1">{item.description}</p>

        <div className="mt-3 flex items-center gap-3">
          {file ? (
            <a href={file} className="btn btn-red" target="_blank" rel="noopener">
              Download
              <ArrowMark className="h-3.5 w-3.5" />
            </a>
          ) : (
            <p className="type-meta flex items-center gap-2 text-ink/50">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-red/60" />
              The file goes up on the first of the month.
            </p>
          )}
        </div>
      </figcaption>
    </figure>
  );
}

function SubHead({ number, title, note }: { number: string; title: string; note: string }) {
  return (
    <header className="flex items-baseline justify-between gap-4 border-b border-ink/10 pb-2">
      <h2 className="type-h2 flex items-baseline gap-2.5">
        <span className="font-heading text-[0.7rem] tracking-[0.1em] text-ink/35 tabular-nums">
          {number}
        </span>
        {title}
      </h2>
      <span className="type-label">{note}</span>
    </header>
  );
}
