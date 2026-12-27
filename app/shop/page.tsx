import type { Metadata } from "next";
import { ProductCard } from "@/components/cards";
import { getProducts } from "@/lib/content";

export const metadata: Metadata = {
  title: "Shop — line-art prints & paper goods",
  description:
    "Original line-art prints, sticker sheets and paper goods from MellowInk Studio. Buy opens the shop's own checkout in a new tab.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const products = await getProducts();

  return (
    <div className="mx-auto max-w-5xl px-5 pt-10 pb-16">
      <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">made in small batches</p>
      <h1 className="mt-2 font-heading text-[30px] leading-[1.1] sm:text-[38px]">The shop</h1>
      <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-ink/65">
        Printed on warm cotton paper, packed by me. &ldquo;Buy&rdquo; takes you straight to the
        checkout — no middle pages.
      </p>

      {products.length === 0 ? (
        <p className="mt-10 border-t border-ink/12 pt-4 text-[13px] text-ink/55">
          The next print run is at the printer. Join the list on the home page and you&apos;ll hear
          first.
        </p>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2">
          {products.map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
        </div>
      )}

      <div className="mt-14 border-t border-ink/12 pt-5 text-[12px] leading-relaxed text-ink/50">
        <p>Shipping worldwide from the studio, 3–5 working days to pack.</p>
        <p className="mt-1">
          Digital goods and freebies live on the{" "}
          <a href="/freebies" className="ink-link text-ink/70">
            freebies page
          </a>
          .
        </p>
      </div>
    </div>
  );
}
