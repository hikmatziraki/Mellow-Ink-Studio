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
      {/* the band: what this is, the one thing to click, and the card itself */}
      <section className="wrap pt-4 sm:pt-7">
        <div className="band grid items-center gap-10 px-6 py-11 sm:grid-cols-[1.02fr_0.98fr] sm:gap-14 sm:px-12 sm:py-16">
          <div className="text-center sm:text-left">
            <p className="type-label">A small illustration studio</p>

            <h1 className="type-display mt-5">
              Free printables,
              <br />
              drawn by hand.
            </h1>

            <p className="type-body mx-auto mt-6 max-w-[27rem] sm:mx-0">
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
        </div>
      </section>

      {/* the sets, so the whole studio fits on one screen */}
      {collections.length > 0 && (
        <section className="wrap mt-14">
          <div className="section-head">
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

      {/* three pages in one soft panel, and nothing else to decide */}
      {three.length > 0 && (
        <section className="wrap mt-14">
          <div className="section-head">
            <h2 className="type-h2">Free pages</h2>
            <Link href="/freebies" className="type-label type-label-red">
              All seven
            </Link>
          </div>

          <div className="panel mt-6 px-4 py-5 sm:px-7 sm:py-7">
            <ul className="grid grid-cols-3 gap-3 sm:gap-6">
              {three.map((item) => (
                <li key={item.id}>
                  <Link href={`/p/${item.slug}`} className="group block">
                    <ArtPlate
                      image={item}
                      ratio="4/5"
                      className="transition-transform duration-300 group-hover:-translate-y-0.5"
                    />
                    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <p className="type-h3 text-[0.95rem] sm:text-[1.05rem]">{item.title}</p>
                      <p className="type-label type-label-red">Free</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* who draws this, and one page a month */}
      <section className="wrap mt-14">
        <div className="band flex flex-col gap-8 px-6 py-10 sm:flex-row sm:items-end sm:justify-between sm:gap-14 sm:px-12 sm:py-14">
          <div>
            <h2 className="type-h2">One person, one ink line.</h2>
            <p className="type-body mt-3 max-w-[24rem] text-ink">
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
