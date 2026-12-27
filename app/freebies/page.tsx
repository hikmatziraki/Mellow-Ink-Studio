import type { Metadata } from "next";
import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { ArrowMark, CatMark } from "@/components/ink/marks";
import { getImages } from "@/lib/studio";
import { publicFileUrl } from "@/lib/content";

export const metadata: Metadata = {
  title: "Free printables: calendars, trackers and wallpapers",
  description:
    "Free line-art printables from MellowInk Studio: a tear-off calendar, habit trackers and phone wallpapers. No signup, personal use.",
  alternates: { canonical: "/freebies" },
};

export default async function FreebiesPage() {
  const images = await getImages();
  const free = images.filter((i) => i.type === "free");
  const forWall = free.filter((i) => i.study !== "wallpaper");
  const forPhone = free.filter((i) => i.study === "wallpaper");
  const file = publicFileUrl(null);

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-xl">
        <h1 className="type-h1">Pages to print or keep</h1>
        <p className="type-body mt-3">
          Everything here is drawn in one ink line and free for personal use. Print at 100% on A4
          or US Letter: no margins, no signup, no watermark.
        </p>
      </header>

      <section className="mt-10">
        <h2 className="type-h2 border-b border-ink/12 pb-2">For the wall</h2>
        <p className="type-meta mt-2">Print at 100%, then tear the top sheet along the dotted line.</p>

        <div className="mt-5 space-y-8">
          {forWall.map((item, i) => (
            <figure
              key={item.id}
              className={
                i === 0
                  ? "grid gap-5 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-start sm:gap-8"
                  : "grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-[minmax(0,7.5rem)_1fr] sm:items-center sm:gap-6"
              }
            >
              <Link href={`/p/${item.slug}`} className="block">
                <ArtPlate image={item} ratio={i === 0 ? "4/5" : "1/1"} priority={i === 0} />
              </Link>

              <figcaption>
                <p className={i === 0 ? "type-h2" : "type-h3"}>
                  <Link href={`/p/${item.slug}`} className="ink-link text-ink">
                    {item.title}
                  </Link>
                </p>
                <p className="type-body mt-1.5 max-w-[30rem]">{item.description}</p>

                <div className="mt-3">
                  {file ? (
                    <a href={file} className="btn btn-red" target="_blank" rel="noopener">
                      Download the PDF
                      <ArrowMark className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <p className="type-meta text-ink/70">
                      The file goes up on the first of the month.
                    </p>
                  )}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {forPhone.length > 0 && (
        <section className="mt-12 border-t border-ink/12 pt-6">
          <h2 className="type-h2">For your phone</h2>
          <p className="type-meta mt-2">Save to your photos, then set as wallpaper.</p>

          <div className="mt-5 flex flex-wrap items-start gap-5">
            {forPhone.map((item, i) => (
              <figure key={item.id} className={i === 0 ? "w-32 shrink-0" : "w-24 shrink-0"}>
                <Link href={`/p/${item.slug}`} className="block">
                  <ArtPlate image={item} ratio="9/16" />
                  <figcaption className="mt-1.5 text-[0.85rem] leading-snug text-ink/70">
                    {item.title}
                  </figcaption>
                </Link>
              </figure>
            ))}
            {forPhone[0] && (
              <p className="type-meta max-w-[16rem] flex-1">{forPhone[0].description}</p>
            )}
          </div>
        </section>
      )}

      <div className="mt-12 border-t border-ink/12 pt-5">
        <p className="type-meta flex items-start gap-2">
          <CatMark className="mt-0.5 h-4 w-6 shrink-0 text-ink/40" />
          <span>
            Personal use only, so please don&apos;t resell or re-upload the files. Sharing this page
            is welcome. Choose &ldquo;actual size&rdquo; rather than &ldquo;fit to page&rdquo; when
            you print, or the tear line drifts.{" "}
            <Link href="/license" className="ink-link text-ink">
              Read the licence
            </Link>
            .
          </span>
        </p>
      </div>
    </div>
  );
}
