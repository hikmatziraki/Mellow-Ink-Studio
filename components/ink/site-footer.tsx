import Link from "next/link";
import { SITE } from "@/lib/site";
import { CatMark, WaveDivider } from "./marks";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-ink/10 pb-16 sm:pb-0">
      <div className="wrap pt-12">
        <div className="flex items-start justify-between gap-6">
          <div className="max-w-xs">
            <p className="font-heading text-[0.95rem] tracking-[0.12em] uppercase">{SITE.short}</p>
            <p className="type-meta mt-2">{SITE.tagline}</p>
            <a
              href={`mailto:${SITE.email}`}
              className="ink-link mt-3 inline-block text-[0.85rem] text-ink/70"
            >
              {SITE.email}
            </a>
          </div>
          <CatMark className="mt-1 h-6 w-9 shrink-0 text-ink/45" />
        </div>

        <div className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-3">
          <FooterColumn
            title="Pages"
            links={[
              { href: "/freebies", label: "Free pages" },
              { href: "/picks", label: "Picks" },
              { href: "/contact", label: "Contact" },
            ]}
          />
          <FooterColumn
            title="Studio"
            links={[
              { href: "/about", label: "The studio" },
              { href: "/license", label: "Licence" },
              { href: "/privacy", label: "Privacy" },
            ]}
          />
          <FooterColumn
            title="Small print"
            links={[
              { href: "/privacy", label: "Privacy" },
              { href: "/affiliate-disclosure", label: "Affiliate disclosure" },
            ]}
          />
        </div>

        <WaveDivider className="mt-10 h-2.5 w-full text-ink/15" />

        <div className="flex flex-col gap-1 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.74rem] text-ink/70">
            © {new Date().getFullYear()} {SITE.name}. Drawn by one pair of hands.
          </p>
          <p className="text-[0.74rem] text-ink/70">
            As an Amazon Associate I earn from qualifying purchases.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title}>
      <p className="type-label">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-[0.86rem] text-ink/65 transition-colors hover:text-red">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
