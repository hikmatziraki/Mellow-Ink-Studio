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
    <div className="wrap max-w-2xl py-10 sm:py-14">
      <h1 className="type-h1">Shop</h1>
      <p className="type-body mt-2">
        Short print runs, posted flat from the studio.
      </p>

      {products.length === 0 ? (
        <p className="type-body mt-8 border-t border-ink/12 pt-5">
          The next print run is at the printer. The shop opens again shortly.
        </p>
      ) : (
        <ul className="mt-8 border-t border-ink/12">
          {products.map((item) => (
            <li key={item.id} className="flex gap-4 border-b border-ink/12 py-5">
              <Link href={`/p/${item.slug}`} className="w-24 shrink-0 sm:w-32">
                <ArtPlate image={item} ratio="4/5" />
              </Link>

              <div className="min-w-0 flex-1">
                <Link href={`/p/${item.slug}`} className="ink-link text-ink">
                  <span className="type-h3">{item.title}</span>
                </Link>
                <p className="type-meta mt-1">{item.description}</p>
                <p className="mt-1.5 text-[0.95rem] text-ink/70">
                  {item.price_label ?? "Price on request"}
                </p>

                <div className="mt-2.5">
                  {item.button_url ? (
                    <TrackedLink
                      href={item.button_url}
                      slug={item.slug}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ink"
                    >
                      Buy
                      <ArrowMark className="h-3.5 w-3.5" />
                    </TrackedLink>
                  ) : (
                    <Link href={`/p/${item.slug}`} className="btn btn-line">
                      See details
                    </Link>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="type-meta mt-6">
        Checkout isn&apos;t connected yet, so every order starts with an email.{" "}
        <Link href="/contact" className="ink-link text-ink">
          Write to me
        </Link>{" "}
        about paper, size or shipping. The{" "}
        <Link href="/freebies" className="ink-link text-ink">
          free pages
        </Link>{" "}
        are on the other page.
      </p>
    </div>
  );
}
