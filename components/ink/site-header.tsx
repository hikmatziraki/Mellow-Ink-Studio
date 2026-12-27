import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { CatMark } from "./marks";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/8 bg-paper/92 backdrop-blur-[2px]">
      <div className="wrap flex items-center justify-between gap-6 py-3">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} — home`}>
          <CatMark className="h-5 w-7 shrink-0 text-red" />
          <span className="flex items-baseline gap-2">
            <span className="font-heading text-[0.95rem] font-medium tracking-[0.1em] text-ink uppercase">
              {SITE.short}
            </span>
            <span className="hidden font-heading text-[0.58rem] tracking-[0.3em] text-ink/40 uppercase sm:inline">
              Studio
            </span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 sm:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="ink-link font-heading text-[0.68rem] tracking-[0.16em] text-ink/65 uppercase transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/freebies"
          className="btn btn-line !min-h-9 !px-3 !text-[0.58rem] sm:hidden"
        >
          Free pages
        </Link>
      </div>
    </header>
  );
}
