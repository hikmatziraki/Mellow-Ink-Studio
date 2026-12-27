import Link from "next/link";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink/10 pb-14 sm:pb-0">
      <div className="mx-auto grid max-w-5xl gap-10 px-5 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-heading text-[15px] tracking-[0.14em] uppercase">{SITE.name}</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/65">{SITE.tagline}</p>
          <p className="mt-4 text-sm text-ink/65">
            <a className="ink-link" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
          </p>
        </div>

        <nav aria-label="Footer" className="text-sm">
          <p className="mb-3 font-heading text-[11px] tracking-[0.18em] text-ink/50 uppercase">Pages</p>
          <ul className="space-y-2 text-ink/70">
            <li><Link className="ink-link" href="/freebies">Freebies</Link></li>
            <li><Link className="ink-link" href="/shop">Shop</Link></li>
            <li><Link className="ink-link" href="/picks">Picks</Link></li>
            <li><Link className="ink-link" href="/about">About</Link></li>
          </ul>
        </nav>

        <nav aria-label="Legal" className="text-sm">
          <p className="mb-3 font-heading text-[11px] tracking-[0.18em] text-ink/50 uppercase">Small print</p>
          <ul className="space-y-2 text-ink/70">
            <li><Link className="ink-link" href="/privacy">Privacy</Link></li>
            <li><Link className="ink-link" href="/affiliate-disclosure">Affiliate disclosure</Link></li>
            <li><Link className="ink-link" href="/admin">Admin</Link></li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto max-w-5xl px-5 pb-10">
        <p className="text-[11px] text-ink/45">
          © {new Date().getFullYear()} {SITE.name}. Artwork is original; please don&apos;t resell it.
          As an Amazon Associate I earn from qualifying purchases.
        </p>
      </div>
    </footer>
  );
}
