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
    <footer className="mt-16 border-t border-ink/10 pb-16 sm:pb-0">
      <div className="wrap py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label={`${SITE.name}, home`}>
            <CatHead className="h-4 w-[15px] shrink-0 text-ink/80" />
            <span className="font-heading text-[0.95rem] font-medium">{SITE.name}</span>
          </Link>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-2">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="type-label transition-colors hover:text-ink">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-ink/8 pt-5 text-[0.8rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Drawn by one pair of hands.
          </p>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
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
