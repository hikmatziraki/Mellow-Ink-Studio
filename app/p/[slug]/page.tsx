import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtPlate } from "@/components/ink/art-plate";
import { ShareRow } from "@/components/ink/share-row";
import { TrackedLink } from "@/components/tracked-link";
import {
  downloadFileName,
  fileFormatLine,
  fileKind,
  publicDownloadUrl,
} from "@/lib/download";
import { getCollections, getImageBySlug, getImages, type Study } from "@/lib/studio";

// A product edited in the admin shows up within a minute, without a rebuild.
export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const image = await getImageBySlug(slug);
  if (!image) return { title: "Not found" };

  return {
    title: image.title,
    description: image.description ?? undefined,
    alternates: { canonical: `/p/${image.slug}` },
    openGraph: {
      title: image.title,
      description: image.description ?? undefined,
      images: image.preview_path ? [{ url: image.preview_path }] : undefined,
    },
    other: { "pinterest:description": image.description ?? "" },
  };
}

/** What the file is, in the fewest honest words. */
function facts(image: { study: string; download_path: string | null }) {
  const sizes =
    image.study === "wallpaper"
      ? image.download_path?.includes("desktop")
        ? "2560 × 1440"
        : "1170 × 2532"
      : "A4 and US Letter";

  return [
    ["Format", fileFormatLine(image.download_path)],
    ["Sizes", sizes],
    ["Licence", "Personal use, free"],
  ] as const;
}

/** The kind of thing it is, said plainly. */
const TYPE_LINE: Record<Study, string> = {
  calendar: "Calendar sheet",
  tracker: "Habit tracker",
  wallpaper: "Wallpaper",
  print: "Print",
  sticker: "Sticker sheet",
};

export default async function PiecePage({ params }: Params) {
  const { slug } = await params;
  const [image, all, collections] = await Promise.all([
    getImageBySlug(slug),
    getImages(),
    getCollections(),
  ]);
  if (!image) notFound();

  const set = collections.find((c) => c.id === image.collection_id);
  const file = publicDownloadUrl(image.download_path);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mellowink.vercel.app").replace(/\/$/, "");
  const pageUrl = `${siteUrl}/p/${image.slug}`;
  const siblings = all.filter((i) => i.id !== image.id).slice(0, 3);

  return (
    <div className="wrap py-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="type-label flex flex-wrap items-center gap-2">
        <Link href="/freebies" className="rounded-full px-2 py-1 transition-colors hover:bg-cream hover:text-ink">
          Free pages
        </Link>
        {set && (
          <>
            <span aria-hidden className="text-ink/30">
              /
            </span>
            <Link
              href={`/c/${set.slug}`}
              className="rounded-full px-2 py-1 transition-colors hover:bg-cream hover:text-ink"
            >
              {set.title}
            </Link>
          </>
        )}
      </nav>

      {/* the piece: a plate on its mount, and everything you can do with it */}
      <div className="panel mt-5 grid gap-6 px-4 py-5 sm:gap-10 sm:px-7 sm:py-7 lg:grid-cols-[1.02fr_0.98fr] lg:items-start">
        <div className="rounded-[var(--radius-tile)] bg-card p-4 shadow-[var(--shadow-panel)] sm:p-6">
          <ArtPlate image={image} ratio="4/5" priority />
        </div>

        <div className="lg:py-2 lg:pr-2">
          <p className="type-label">{TYPE_LINE[image.study]}</p>
          <h1 className="type-h1 mt-3">{image.title}</h1>
          <p className="type-body mt-4 max-w-[28rem]">{image.description}</p>

          <p className="type-label type-label-red mt-7">Free</p>

          {/* No new tab and no viewer: the server sends the file as an
              attachment, and the link asks for a save as well, so one tap is the
              whole job on a phone. */}
          <div className="mt-4">
            {file ? (
              <TrackedLink
                href={file}
                slug={image.slug}
                event="download"
                className="btn btn-red w-full sm:w-auto sm:px-8"
                download={downloadFileName(image.download_path) ?? true}
              >
                Download {fileKind(image.download_path)}
              </TrackedLink>
            ) : (
              <p className="type-meta">The file goes up on the first of the month.</p>
            )}
          </div>

          <ShareRow url={pageUrl} title={`${image.title} · MellowInk Studio`} />

          <dl className="mt-8 flex flex-wrap gap-2">
            {facts(image).map(([label, value]) => (
              <div key={label} className="chip">
                <dt className="text-ink/50">{label}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <p className="type-meta mt-5">
            {image.study === "wallpaper"
              ? "Save it to your photos, then set it as your wallpaper."
              : "Print at 100%, at home or at a print shop."}
          </p>
        </div>
      </div>

      {siblings.length > 0 && (
        <section className="mt-10">
          <div className="section-head px-1">
            <h2 className="type-h2">More free pages</h2>
            <Link href="/freebies" className="type-label type-label-red">
              All seven
            </Link>
          </div>
          <div className="panel mt-5 px-4 py-5 sm:px-7 sm:py-6">
            <ul className="grid grid-cols-3 gap-3 sm:gap-6">
              {siblings.map((item) => (
                <li key={item.id}>
                  <Link href={`/p/${item.slug}`} className="group block">
                    <ArtPlate
                      image={item}
                      ratio="4/5"
                      className="transition-transform duration-300 group-hover:-translate-y-0.5"
                    />
                    <p className="type-h3 mt-3 text-[0.95rem] sm:text-[1.05rem]">{item.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
