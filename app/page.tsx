import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { CollectionBlock } from "@/components/ink/collection-block";
import { SignupSlip } from "@/components/ink/signup-slip";
import { TearOffCard } from "@/components/ink/tear-off-card";
import { getCollections, getImages, imagesIn, publicAssetUrl } from "@/lib/studio";

// The calendar sheet is drawn from the live catalogue, so this renders per request.
export const dynamic = "force-dynamic";

const PREFERRED = ["january-2027", "sleeping-cat-tracker", "slow-days-print-set"];

export default async function HomePage() {
  const [images, collections] = await Promise.all([getImages(), getCollections()]);
  const three = [
    ...PREFERRED.flatMap((slug) => images.filter((i) => i.slug === slug)),
    ...images.filter((i) => !PREFERRED.includes(i.slug)),
  ].slice(0, 3);

  const january = images.find((i) => i.slug === "january-2027");
  const plate = publicAssetUrl(january?.preview_path ?? "/previews/january-2027.png") ?? "";

  return (
    <>
      {/* what this is, and the one thing to click */}
      <section className="wrap grid gap-12 pt-10 pb-14 sm:grid-cols-[1.04fr_0.96fr] sm:items-start sm:gap-16 sm:pt-16 sm:pb-20">
        <div>
          <p className="type-label">A small illustration studio</p>

          <h1 className="type-display mt-4">
            Free printables,
            <br />
            drawn by hand.
          </h1>

          <p className="type-body mt-6 max-w-[26rem]">
            Calendars, trackers, planners, prints and wallpapers. One ink line, free to print at
            home.
          </p>

          <Link href="/freebies" className="btn btn-red mt-8">
            Get a free page
          </Link>
        </div>

        <div className="flex justify-center sm:justify-end">
          <TearOffCard plate={plate} />
        </div>
      </section>

      {/* the two sets, so the whole studio fits on one screen */}
      {collections.length > 0 && (
        <section className="wrap">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="type-h2">Collections</h2>
            <Link href="/collections" className="type-label type-label-red">
              Both sets
            </Link>
          </div>

          <ul className="mt-6 grid gap-5 sm:grid-cols-2 sm:gap-6">
            {collections.map((collection) => {
              const pieces = imagesIn(collection, images);
              return (
                <CollectionBlock
                  key={collection.id}
                  href={`/c/${collection.slug}`}
                  title={collection.title}
                  note={collection.description}
                  count={pieces.length}
                  plates={pieces}
                />
              );
            })}
          </ul>
        </section>
      )}

      {/* three pages, and nothing else to decide */}
      {three.length > 0 && (
        <section className="wrap mt-14">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="type-h2">Free pages</h2>
            <Link href="/freebies" className="type-label type-label-red">
              All seven
            </Link>
          </div>

          <ul className="mt-6 grid grid-cols-3 gap-4 sm:gap-6">
            {three.map((item) => (
              <li key={item.id}>
                <Link href={`/p/${item.slug}`} className="group block">
                  <ArtPlate image={item} ratio="4/5" className="transition-opacity group-hover:opacity-90" />
                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <p className="type-h3">{item.title}</p>
                    <p className="type-label type-label-red">Free</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* who draws this, and one page a month */}
      <section className="mt-14 bg-cream">
        <div className="wrap flex flex-col gap-8 py-12 sm:flex-row sm:items-end sm:justify-between sm:gap-14 sm:py-14">
          <div>
            <h2 className="type-h2">One person, one ink line.</h2>
            <p className="type-body mt-2 max-w-[24rem] text-ink">
              Everything here is free. No shop, no checkout.
            </p>
          </div>
          <div className="w-full sm:max-w-[26rem]">
            <SignupSlip compact />
          </div>
        </div>
      </section>
    </>
  );
}
