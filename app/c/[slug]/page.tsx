import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtPlate } from "@/components/ink/art-plate";
import { getCollections, getImages, imagesIn } from "@/lib/studio";

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const collections = await getCollections();
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) return { title: "Not found" };

  return {
    title: collection.title,
    description: collection.description ?? undefined,
    alternates: { canonical: `/c/${collection.slug}` },
  };
}

export default async function CollectionPage({ params }: Params) {
  const { slug } = await params;
  const [collections, images] = await Promise.all([getCollections(), getImages()]);
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();

  const pieces = imagesIn(collection, images);

  return (
    <div className="wrap py-10 sm:py-14">
      <Link href="/collections" className="type-label transition-colors hover:text-ink">
        Collections
      </Link>

      <header className="mt-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-b border-ink/10 pb-6">
        <div>
          <h1 className="type-h1">{collection.title}</h1>
          {collection.description && (
            <p className="type-body mt-3 max-w-[32rem]">{collection.description}</p>
          )}
        </div>
        <p className="type-label whitespace-nowrap">
          {pieces.length} {pieces.length === 1 ? "page" : "pages"}
        </p>
      </header>

      {pieces.length === 0 ? (
        <p className="type-body mt-10">This set is empty for now. The next page lands on the first.</p>
      ) : (
        <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12">
          {pieces.map((item) => (
            <li key={item.id}>
              <Link href={`/p/${item.slug}`} className="group block">
                <ArtPlate image={item} ratio="4/5" className="transition-opacity group-hover:opacity-90" />
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h2 className="type-h3">{item.title}</h2>
                  <p className="type-label type-label-red">Free</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
