import Link from "next/link";
import { NAV } from "@/lib/site";
import { CatHead } from "./marks";

/**
 * One wordmark, four links, and search. Nothing else belongs up here.
 *
 * The bar sits inside the sheet, not above it: the wordmark on the left, the
 * four destinations in the middle, search on the right. On a phone the middle
 * disappears and the bar at the bottom edge takes over.
 */
export function SiteHeader() {
  return (
    <header className="border-b border-[color:var(--line-soft)]">
      <div className="wrap grid grid-cols-[1fr_auto] items-center gap-4 py-4 sm:grid-cols-[1fr_auto_1fr] sm:py-5">
        <Link
          href="/"
          className="flex items-center gap-2.5 justify-self-start"
          aria-label="MellowInk Studio, home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream">
            <CatHead className="h-[17px] w-4 shrink-0 text-ink" />
          </span>
          <span className="font-heading text-[1.05rem] font-medium tracking-[0.01em]">
            MellowInk Studio
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="type-label rounded-full px-3.5 py-2 transition-colors hover:bg-cream hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/search"
          className="type-label type-label-red justify-self-end rounded-full px-3.5 py-2 transition-colors hover:bg-blush/60"
        >
          Search
        </Link>
      </div>
    </header>
  );
}
