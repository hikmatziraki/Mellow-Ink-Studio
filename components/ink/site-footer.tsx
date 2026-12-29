import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { CatHead } from "./marks";

const SMALL = [
  { href: "/license", label: "Licence" },
  { href: "/privacy", label: "Privacy" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="section-gap pb-24 border-t border-[color:var(--line-soft)] bg-mist/60 sm:pb-0">
      <div className="wrap py-8 sm:py-10">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-2.5" aria-label={`${SITE.name}, home`}>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-card">
              <CatHead className="h-4 w-[15px] shrink-0 text-ink/80" />
            </span>
            <span className="font-heading text-[0.95rem] font-medium">{SITE.name}</span>
          </Link>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-2 gap-y-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="type-label rounded-full px-3 py-1.5 transition-colors hover:bg-card hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-[var(--gap-block)] flex flex-col gap-3 border-t border-[color:var(--line-soft)] pt-5 text-[0.85rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Drawn by one pair of hands.
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            {SMALL.map((l) => (
              <Link key={l.href} href={l.href} className="transition-colors hover:text-ink">
                {l.label}
              </Link>
            ))}
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-ink"
            >
              Instagram
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
