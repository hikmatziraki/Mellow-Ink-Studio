import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtPlate } from "@/components/ink/art-plate";
import { TrackedLink } from "@/components/tracked-link";
import { ArrowMark, CatMark } from "@/components/ink/marks";
import { getImageBySlug, getImages } from "@/lib/studio";
import { publicAssetUrl } from "@/lib/content";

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

  const isFree = image.type === "free";
  const file = publicAssetUrl(image.download_path);
  const siblings = all.filter((i) => i.id !== image.id && i.type === image.type).slice(0, 2);

  return (
    <div className="wrap py-8 sm:py-12">
      <Link
        href={isFree ? "/freebies" : "/shop"}
        className="ink-link font-heading text-[0.66rem] tracking-[0.14em] text-ink/70 uppercase"
      >
        {isFree ? "Free pages" : "The shop"}
      </Link>

      <div className="mt-6 grid gap-8 sm:grid-cols-[1.05fr_0.95fr] sm:items-start sm:gap-12">
        <div className="sm:sticky sm:top-24">
          <ArtPlate image={image} ratio="4/5" priority />
        </div>

        <div className="sm:pt-2">
          <h1 className="type-h1">{image.title}</h1>

          <p className="type-meta mt-2">
            {isFree ? "Free" : (image.price_label ?? "Price on request")}
            {isFree ? ", personal use" : ", posted from the studio"}
          </p>

          <p className="type-body mt-4 max-w-[27rem]">{image.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            {isFree ? (
              file ? (
                <TrackedLink
                  href={file}
                  slug={image.slug}
                  event="download"
                  className="btn btn-red"
                  target="_blank"
                  rel="noopener"
                >
                  Download
                  <ArrowMark className="h-3.5 w-3.5" />
                </TrackedLink>
              ) : (
                <span className="type-meta text-ink/70">
                  The file goes up on the first of the month.
                </span>
              )
            ) : image.button_url ? (
              <TrackedLink
                href={image.button_url}
                slug={image.slug}
                className="btn btn-ink"
                target="_blank"
                rel="noopener noreferrer"
              >
                Buy for {image.price_label ?? "this price"}
                <ArrowMark className="h-3.5 w-3.5" />
              </TrackedLink>
            ) : (
              <Link href="/contact" className="btn btn-ink">
                Ask about this print
              </Link>
            )}

            <Link
              href={isFree ? "/shop" : "/freebies"}
              className="ink-link font-heading text-[0.66rem] tracking-[0.14em] text-ink/70 uppercase"
            >
              {isFree ? "The shop" : "Free pages"}
            </Link>
          </div>

          <dl className="mt-8 border-t border-ink/12 text-[0.9rem]">
            {isFree ? (
              <>
                <Row term="Format" detail="PDF, A4 and US Letter, print at 100%" />
                <Row term="Licence" detail="Personal use. Not for resale." />
                <Row term="Cost" detail="Nothing, and no signup." />
              </>
            ) : (
              <>
                <Row term="Price" detail={image.price_label ?? "Ask for a quote"} />
                <Row term="Post" detail="Posted flat, shipping worked out at checkout" />
                <Row term="Questions" detail="Ask before ordering; I answer every email" />
              </>
            )}
          </dl>

          <p className="type-meta mt-5 flex items-start gap-2">
            <CatMark className="mt-0.5 h-4 w-6 shrink-0 text-ink/40" />
            <span>
              {isFree ? (
                <>
                  Personal use only.{" "}
                  <Link href="/license" className="ink-link text-ink">
                    Read the licence
                  </Link>
                  .
                </>
              ) : (
                <>
                  Checkout opens shortly.{" "}
                  <Link href="/contact" className="ink-link text-ink">
                    Write to me
                  </Link>{" "}
                  about paper, size or shipping first.
                </>
              )}
            </span>
          </p>
        </div>
      </div>

      {siblings.length > 0 && (
        <section className="mt-14 border-t border-ink/12 pt-6">
          <h2 className="type-h2">
            {isFree ? "More free pages" : "More from the shop"}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-4">
            {siblings.map((item) => (
              <li key={item.id}>
                <Link href={`/p/${item.slug}`} className="block">
                  <ArtPlate image={item} ratio="1/1" />
                  <span className="mt-1.5 block text-[0.85rem] leading-snug text-ink/70">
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

function Row({ term, detail }: { term: string; detail: string }) {
  return (
    <div className="flex gap-4 border-b border-ink/8 py-2">
      <dt className="w-20 shrink-0 font-heading text-[0.66rem] tracking-[0.14em] text-ink/70 uppercase">
        {term}
      </dt>
      <dd className="text-ink/80">{detail}</dd>
    </div>
  );
}
