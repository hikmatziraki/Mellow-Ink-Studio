import Link from "next/link";
import { NAV } from "@/lib/site";
import { CatHead } from "./marks";

/**
 * One wordmark, four links, and search. Nothing else belongs up here.
 * The aliased address is short, so the wordmark can carry the full name.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur-sm">
      <div className="wrap flex items-center justify-between gap-6 py-4">
        <Link href="/" className="flex items-center gap-3" aria-label="MellowInk Studio, home">
          <CatHead className="h-[18px] w-[17px] shrink-0 text-ink" />
          <span className="font-heading text-[1.05rem] font-medium">MellowInk Studio</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 sm:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="type-label transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/search" className="type-label type-label-red">
            Search
          </Link>
        </nav>

        <Link href="/search" className="type-label type-label-red sm:hidden">
          Search
        </Link>
      </div>
    </header>
  );
}
