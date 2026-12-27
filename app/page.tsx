import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { SignupSlip } from "@/components/ink/signup-slip";
import { TearOffCard } from "@/components/ink/tear-off-card";
import { getImages, publicAssetUrl } from "@/lib/studio";

// The calendar sheet is drawn from the live catalogue, so this renders per request.
export const dynamic = "force-dynamic";

const PREFERRED = ["january-2027", "sleeping-cat-tracker", "slow-days-print-set"];

export default async function HomePage() {
  const images = await getImages();
  const three = [
    ...PREFERRED.flatMap((slug) => images.filter((i) => i.slug === slug)),
    ...images.filter((i) => !PREFERRED.includes(i.slug)),
  ].slice(0, 3);

  const january = images.find((i) => i.slug === "january-2027");
  const plate = publicAssetUrl(january?.preview_path ?? "/previews/january-2027.png") ?? "";

  return (
    <>
      {/* what this is, and the one thing to click */}
      <section className="wrap grid gap-12 pt-10 pb-16 sm:grid-cols-[1.04fr_0.96fr] sm:items-start sm:gap-14 sm:pt-16 sm:pb-24">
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

      {/* three pages, and nothing else to decide */}
      {three.length > 0 && (
        <section className="wrap">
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

      {/* the whole promise, because it is unusual */}
      <section className="mt-16 bg-cream">
        <div className="wrap flex flex-col gap-3 py-12 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="type-h2">No shop, no checkout.</h2>
            <p className="type-body mt-2">Every page here is free to download and print.</p>
          </div>
          <Link href="/freebies" className="type-label type-label-red sm:text-right">
            All seven pages
          </Link>
        </div>
      </section>

      {/* one page a month, one line */}
      <section className="wrap mt-14 border-t border-ink/10 pt-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="type-h3">One page a month.</h2>
            <p className="type-meta mt-1">It arrives on the first. One email, nothing else.</p>
          </div>
          <div className="w-full sm:max-w-[26rem]">
            <SignupSlip compact />
          </div>
        </div>
      </section>
    </>
  );
}
