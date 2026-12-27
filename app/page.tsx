import Link from "next/link";
import { SleepingCat } from "@/components/sleeping-cat";
import { TearOffCalendar } from "@/components/tear-off-calendar";
import { SubscribeForm } from "@/components/subscribe-form";
import { FreebieCard, PickCard, ProductCard, SectionHead, MoreLink } from "@/components/cards";
import { getFreebies, getPicks, getProducts } from "@/lib/content";
import { todayPage } from "@/lib/today";

// The tear-off page shows *today*, so the hero is rendered per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [freebies, products, picks] = await Promise.all([getFreebies(), getProducts(), getPicks()]);
  const featured = products[0];
  const otherFreebies = freebies.filter((f) => f.slug !== "january-2027").slice(0, 2);
  const picksPreview = picks.slice(0, 2);
  const heroFreebie = freebies.find((f) => f.slug === "january-2027") ?? freebies[0];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-5 pt-8 pb-14 sm:pt-14">
        <div className="grid items-center gap-10 sm:grid-cols-[1.05fr_0.95fr] sm:gap-8">
          <div className="order-2 sm:order-1">
            <p className="font-heading text-[10px] tracking-[0.24em] text-red uppercase">
              illustrated slowly · since 2024
            </p>
            <h1 className="mt-3 font-heading text-[34px] leading-[1.05] font-medium tracking-[-0.02em] sm:text-[46px]">
              Free printables,
              <br />
              drawn by hand
              <span className="text-red">.</span>
            </h1>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ink/70">
              A sleeping cat draws itself here, then a calendar page waits for you to tear it off.
              No newsletter wall, no noise — just paper.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#free-downloads"
                className="inline-flex min-h-12 items-center rounded-full bg-red px-6 font-heading text-[12px] tracking-[0.1em] text-paper uppercase transition-transform active:scale-[0.98]"
              >
                Get the free page
              </a>
              <Link
                href="/shop"
                className="ink-link inline-flex min-h-12 items-center font-heading text-[12px] tracking-[0.1em] text-ink/70 uppercase"
              >
                Shop the prints
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <SleepingCat className="h-12 w-12 text-ink/70" />
              <p className="max-w-[15rem] text-[12px] leading-relaxed text-ink/50">
                He naps while I draw. One continuous ink line, every time.
              </p>
            </div>
          </div>

          <div className="order-1 flex justify-center sm:order-2 sm:justify-end">
            <TearOffCalendar today={todayPage()} downloadHref="/freebies" />
          </div>
        </div>
      </section>

      {/* ── Free downloads ───────────────────────────────────────────── */}
      <section id="free-downloads" className="mx-auto max-w-5xl scroll-mt-16 px-5 py-6">
        <SectionHead eyebrow="free, always" title="Take a page with you">
          <MoreLink href="/freebies">All freebies</MoreLink>
        </SectionHead>
        {freebies.length === 0 ? (
          <p className="border-t border-ink/12 pt-4 text-[13px] text-ink/50">
            New pages are being drawn. Check back on the first of the month.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
            {heroFreebie && <FreebieCard item={heroFreebie} />}
            {otherFreebies.map((f) => (
              <FreebieCard key={f.id} item={f} />
            ))}
          </div>
        )}
      </section>

      {/* ── Featured product ─────────────────────────────────────────── */}
      {featured && (
        <section className="mt-16 bg-blush/35 py-12">
          <div className="mx-auto max-w-5xl px-5">
            <SectionHead eyebrow="this month in the shop" title="Made for slow mornings">
              <MoreLink href="/shop">Shop all</MoreLink>
            </SectionHead>
            <ProductCard item={featured} featured />
          </div>
        </section>
      )}

      {/* ── Picks preview ────────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-5 py-14">
        <SectionHead eyebrow="things I actually use" title="Three pens, one frame">
          <MoreLink href="/picks">All picks</MoreLink>
        </SectionHead>
        <div>
          {picksPreview.map((p) => (
            <PickCard key={p.id} item={p} />
          ))}
        </div>
      </section>

      {/* ── Email signup ─────────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-5 pb-16">
        <div className="rounded-[10px] border border-ink/12 bg-paper px-5 py-7 sm:px-8">
          <div className="grid gap-6 sm:grid-cols-[1fr_1fr] sm:items-center">
            <div>
              <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">pen pals</p>
              <h2 className="mt-1.5 font-heading text-[22px] leading-tight">
                One page, once a month
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink/60">
                The new calendar page arrives on the first day of each month, free. Nothing else.
              </p>
            </div>
            <SubscribeForm />
          </div>
        </div>
      </section>
    </>
  );
}
