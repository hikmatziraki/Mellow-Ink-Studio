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
    <div className="wrap py-8 sm:py-12">
      <Link href="/collections" className="type-label rounded-full px-2 py-1 transition-colors hover:bg-cream hover:text-ink">
        Collections
      </Link>

      <header className="band mt-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-6 py-8 sm:px-10 sm:py-11">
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
        <div className="panel mt-6 px-4 py-6 sm:px-7 sm:py-8">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10">
          {pieces.map((item) => (
            <li key={item.id}>
              <Link href={`/p/${item.slug}`} className="group block">
                <ArtPlate image={item} ratio="4/5" className="transition-transform duration-300 group-hover:-translate-y-0.5" />
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h2 className="type-h3">{item.title}</h2>
                  <p className="type-label type-label-red">Free</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        </div>
      )}
    </div>
  );
}
