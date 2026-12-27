import type { Metadata } from "next";
import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { TrackedLink } from "@/components/tracked-link";
import { ArrowMark, StarMark } from "@/components/ink/marks";
import { getImages } from "@/lib/studio";

export const metadata: Metadata = {
  title: "Shop — prints & paper goods",
  description:
    "Small-batch line-art prints, sticker sheets and paper goods from MellowInk Studio. Each piece is printed and packed by hand.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const images = await getImages();
  const products = images.filter((i) => i.type === "paid");

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-xl">
        <p className="type-label flex items-center gap-2">
          <StarMark className="h-2.5 w-2.5 text-red" />
          printed in small batches
        </p>
        <h1 className="type-h1 mt-2.5">The shop</h1>
        <p className="type-body mt-3">
          Cotton paper, matte ink, packed flat. If a piece sells out, it comes back — I print in
          tens, not thousands.
        </p>
      </header>

      {products.length === 0 ? (
        <p className="type-body mt-10 border-t border-ink/12 pt-4">
          The next print run is at the printer. The shop opens again shortly.
        </p>
      ) : (
        <div className="mt-10 space-y-14">
          {products.map((item, i) => (
            <article
              key={item.id}
              className={`grid gap-6 sm:grid-cols-2 sm:items-center sm:gap-12 ${
                i % 2 === 1 ? "sm:[&>figure]:order-2" : ""
              }`}
            >
              <figure className={i % 2 === 0 ? "sm:mr-6" : "sm:ml-6"}>
                <ArtPlate image={item} ratio="4/5" />
              </figure>

              <div>
                <p className="type-label">
                  <span className="tabular-nums text-ink/35">0{i + 1}</span> ·{" "}
                  {item.price_label ?? "price on request"}
                </p>
                <h2 className="type-h1 mt-2">{item.title}</h2>
                <p className="type-body mt-3 max-w-[26rem]">{item.description}</p>

                <ul className="mt-4 space-y-1 text-[0.86rem] text-ink/60">
                  <li>· Printed on 300 gsm warm cotton paper</li>
                  <li>· Posted flat between two boards</li>
                  <li>· Signed on the back of the top sheet</li>
                </ul>

                <div className="mt-6">
                  {item.button_url ? (
                    <TrackedLink
                      href={item.button_url}
                      slug={item.slug}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ink"
                    >
                      Buy {item.price_label ? `— ${item.price_label}` : ""}
                      <ArrowMark className="h-3.5 w-3.5" />
                    </TrackedLink>
                  ) : (
                    <div>
                      <span className="btn btn-line pointer-events-none opacity-50">Buy</span>
                      <p className="type-meta mt-2 max-w-[22rem]">
                        Checkout isn&apos;t open yet —{" "}
                        <Link href="/contact" className="ink-link text-ink/70">
                          write to me
                        </Link>{" "}
                        and I&apos;ll tell you when it is.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="type-meta mt-12 border-t border-ink/12 pt-4">
        Digital pages live on the{" "}
        <Link href="/freebies" className="ink-link text-ink/70">
          freebies page
        </Link>
        . Shipping is worked out at checkout.
      </p>
    </div>
  );
}
