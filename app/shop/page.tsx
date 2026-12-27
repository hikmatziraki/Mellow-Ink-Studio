import type { Metadata } from "next";
import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { TrackedLink } from "@/components/tracked-link";
import { ArrowMark } from "@/components/ink/marks";
import { getImages } from "@/lib/studio";

export const metadata: Metadata = {
  title: "Shop: prints and paper goods",
  description:
    "Line-art prints and small paper goods from MellowInk Studio, printed in short runs and posted flat.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const images = await getImages();
  const products = images.filter((i) => i.type === "paid");

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-xl">
        <h1 className="type-h1">The shop</h1>
        <p className="type-body mt-3">
          Prints are made in short runs and posted flat. If something sells out it comes back,
          because I print in tens rather than thousands.
        </p>
      </header>

      {products.length === 0 ? (
        <p className="type-body mt-10 border-t border-ink/12 pt-4">
          The next print run is at the printer. The shop opens again shortly.
        </p>
      ) : (
        <div className="mt-10 space-y-12">
          {products.map((item, i) => {
            const flipped = i % 2 === 1;
            return (
              <article
                key={item.id}
                className={`grid gap-5 border-t border-ink/12 pt-8 sm:grid-cols-2 sm:items-center sm:gap-10 ${
                  flipped ? "sm:[&>figure]:order-2" : ""
                }`}
              >
                <figure className={flipped ? "sm:ml-4" : "sm:mr-4"}>
                  <Link href={`/p/${item.slug}`} className="block">
                    <ArtPlate image={item} ratio="4/5" />
                  </Link>
                </figure>

                <div>
                  <h2 className="type-h1">
                    <Link href={`/p/${item.slug}`} className="ink-link text-ink">
                      {item.title}
                    </Link>
                  </h2>
                  <p className="type-body mt-2.5 max-w-[26rem]">{item.description}</p>

                  <p className="type-meta mt-3">
                    {item.price_label
                      ? `${item.price_label}. Posted flat, shipping at checkout.`
                      : "Price and shipping on request."}
                  </p>

                  <div className="mt-5">
                    {item.button_url ? (
                      <TrackedLink
                        href={item.button_url}
                        slug={item.slug}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ink"
                      >
                        Buy {item.price_label ? `for ${item.price_label}` : "this print"}
                        <ArrowMark className="h-3.5 w-3.5" />
                      </TrackedLink>
                    ) : (
                      <>
                        <span className="btn btn-line pointer-events-none opacity-50">Buy</span>
                        <p className="type-meta mt-2 max-w-[22rem]">
                          Checkout isn&apos;t open yet.{" "}
                          <Link href="/contact" className="ink-link text-ink">
                            Write to me
                          </Link>{" "}
                          and I&apos;ll tell you when it is, or answer anything about paper and size
                          first.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="type-meta mt-12 border-t border-ink/12 pt-4">
        The digital pages are on the{" "}
        <Link href="/freebies" className="ink-link text-ink">
          freebies page
        </Link>
        .
      </p>
    </div>
  );
}
