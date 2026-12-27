import Link from "next/link";
import { NAV, SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="group flex items-center gap-2" aria-label="MellowInk Studio home">
          <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" className="shrink-0">
            <path
              d="M5 20c0-6 4.9-10 11-10s11 4 11 10"
              fill="none"
              stroke="#9E0B0F"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M7 19c2.4-2 5.4-3 9-3s6.6 1 9 3"
              fill="none"
              stroke="#9E0B0F"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity=".5"
            />
            <path d="M14.5 15.6h.01M17.5 15.6h.01" stroke="#151318" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="font-heading text-[15px] font-medium tracking-[0.14em] uppercase">
            {SITE.name}
          </span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-4 text-[13px]">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="ink-link hidden text-ink/70 transition-colors hover:text-ink sm:inline"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/freebies"
            className="rounded-full bg-red px-3.5 py-1.5 font-heading text-[12px] font-medium tracking-[0.08em] text-paper uppercase transition-transform active:scale-95 sm:hidden"
          >
            Free
          </Link>
        </nav>
      </div>
    </header>
  );
}
