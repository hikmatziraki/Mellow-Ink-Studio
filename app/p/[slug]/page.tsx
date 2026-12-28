import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtPlate } from "@/components/ink/art-plate";
import { ShareRow } from "@/components/ink/share-row";
import { TrackedLink } from "@/components/tracked-link";
import { downloadFileName, publicDownloadUrl } from "@/lib/download";
import {
  fileKind,
  getCollections,
  getImageBySlug,
  getImages,
  type Study,
} from "@/lib/studio";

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
  const kind = fileKind(image.download_path);
  const sizes =
    image.study === "wallpaper"
      ? image.download_path?.includes("desktop")
        ? "2560 × 1440"
        : "1170 × 2532"
      : "A4 and US Letter";

  return [
    ["Format", kind === "PDF" ? "PDF, ready to print" : "PNG, ready to save"],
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
    <div className="wrap py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="type-label flex items-center gap-2">
        {set && (
          <>
            <Link href={`/c/${set.slug}`} className="transition-colors hover:text-ink">
              {set.title}
            </Link>
            <span aria-hidden className="text-ink/40">
              /
            </span>
          </>
        )}
        <Link href="/freebies" className="transition-colors hover:text-ink">
          Free page
        </Link>
      </nav>

      <div className="mt-7 grid gap-8 sm:grid-cols-[1.05fr_0.95fr] sm:gap-14">
        <div className="rounded-[2px] bg-cream p-6 sm:p-8">
          <ArtPlate image={image} ratio="4/5" priority />
        </div>

        <div className="sm:pt-4">
          <p className="type-label">{TYPE_LINE[image.study]}</p>
          <h1 className="type-h1 mt-2">{image.title}</h1>
          <p className="type-body mt-4 max-w-[26rem]">{image.description}</p>

          <p className="type-label type-label-red mt-6">Free</p>
          <span aria-hidden className="mt-1.5 block h-[1.5px] w-[3.5rem] bg-rose" />

          {/* No new tab and no viewer: the server sends the file as an
              attachment, and the link asks for a save as well, so one tap is the
              whole job on a phone. */}
          <div className="mt-6">
            {file ? (
              <TrackedLink
                href={file}
                slug={image.slug}
                event="download"
                className="btn btn-red"
                download={downloadFileName(image.download_path) ?? true}
              >
                Download {fileKind(image.download_path)}
              </TrackedLink>
            ) : (
              <p className="type-meta">The file goes up on the first of the month.</p>
            )}
          </div>

          <ShareRow url={pageUrl} title={`${image.title} · MellowInk Studio`} />

          <dl className="mt-10 border-t border-ink/10">
            {facts(image).map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-6 border-b border-ink/10 py-3">
                <dt className="type-label">{label}</dt>
                <dd className="text-[0.95rem] text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <p className="type-meta mt-4">
            {image.study === "wallpaper"
              ? "Save it to your photos, then set it as your wallpaper."
              : "Print at 100%, at home or at a print shop."}
          </p>
        </div>
      </div>

      {siblings.length > 0 && (
        <section className="mt-16 border-t border-ink/10 pt-8">
          <h2 className="type-h2">More free pages</h2>
          <ul className="mt-6 grid grid-cols-3 gap-4 sm:gap-6">
            {siblings.map((item) => (
              <li key={item.id}>
                <Link href={`/p/${item.slug}`} className="group block">
                  <ArtPlate image={item} ratio="4/5" className="transition-opacity group-hover:opacity-90" />
                  <p className="type-h3 mt-3">{item.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
