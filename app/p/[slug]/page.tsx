import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtPlate } from "@/components/ink/art-plate";
import { TrackedLink } from "@/components/tracked-link";
import { ArrowMark } from "@/components/ink/marks";
import { fileKind, fileNote, getImageBySlug, getImages, publicAssetUrl } from "@/lib/studio";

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
    openGraph: { title: image.title, description: image.description ?? undefined },
  };
}

export default async function PiecePage({ params }: Params) {
  const { slug } = await params;
  const [image, all] = await Promise.all([getImageBySlug(slug), getImages()]);
  if (!image) notFound();

  const file = publicAssetUrl(image.download_path);
  const siblings = all
    .filter((i) => i.id !== image.id)
    .sort((a, b) => Math.abs(a.position - image.position) - Math.abs(b.position - image.position))
    .slice(0, 2);

  return (
    <div className="wrap max-w-3xl py-8 sm:py-12">
      <Link
        href="/freebies"
        className="ink-link font-heading text-[0.68rem] tracking-[0.12em] text-ink/70 uppercase"
      >
        Free pages
      </Link>

      <div className="mt-5 grid gap-6 sm:grid-cols-[0.9fr_1.1fr] sm:items-start sm:gap-10">
        <ArtPlate image={image} ratio="4/5" priority />

        <div>
          <h1 className="type-h1">{image.title}</h1>
          <p className="type-label mt-2 text-red">Free</p>

          <p className="type-body mt-3">{image.description}</p>

          <div className="mt-6">
            {file ? (
              <TrackedLink
                href={file}
                slug={image.slug}
                event="download"
                className="btn btn-red"
                target="_blank"
                rel="noopener"
              >
                Download {fileKind(image.download_path)}
                <ArrowMark className="h-3.5 w-3.5" />
              </TrackedLink>
            ) : (
              <p className="type-meta">The file goes up on the first of the month.</p>
            )}
          </div>

          <p className="type-meta mt-6 border-t border-ink/12 pt-3">
            {fileNote(image.study)}{" "}
            <Link href="/license" className="ink-link text-ink">
              Licence
            </Link>
            .
          </p>
        </div>
      </div>

      {siblings.length > 0 && (
        <section className="mt-12 border-t border-ink/12 pt-5">
          <h2 className="type-h3">More free pages</h2>
          <ul className="mt-3 flex gap-3 sm:gap-4">
            {siblings.map((item) => (
              <li key={item.id} className="w-24 sm:w-32">
                <Link href={`/p/${item.slug}`} className="block">
                  <ArtPlate image={item} ratio="1/1" />
                  <span className="mt-1.5 block text-[0.82rem] leading-snug text-ink/70">
                    {item.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
