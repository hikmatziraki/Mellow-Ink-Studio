import type { Metadata } from "next";
import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { coverFor, getCollections, getImages, imagesIn } from "@/lib/studio";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Collections",
  description:
    "The studio, grouped: pages for paper, and pages for screens. Two small sets, nothing to hunt through.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const [collections, images] = await Promise.all([getCollections(), getImages()]);

  return (
    <div className="wrap py-8 sm:py-12">
      <h1 className="type-h1">Collections</h1>
      <p className="type-body mt-3 max-w-[30rem]">
        The studio, grouped. Two sets for now: pages you print, and pages that live on a screen.
      </p>

      <div className="panel mt-[var(--gap-block)]">
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
        {collections.map((collection) => {
          const cover = coverFor(collection, images);
          const count = imagesIn(collection, images).length;

          return (
            <li key={collection.id}>
              <Link href={`/c/${collection.slug}`} className="group block transition-transform duration-300 hover:-translate-y-0.5">
                {cover && <ArtPlate image={cover} ratio="4/5" />}
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h2 className="type-h2">{collection.title}</h2>
                  <p className="type-label">
                    {count} {count === 1 ? "page" : "pages"}
                  </p>
                </div>
                {collection.description && (
                  <p className="type-body mt-2 max-w-[26rem]">{collection.description}</p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      </div>
    </div>
  );
}
