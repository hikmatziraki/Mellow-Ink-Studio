import Link from "next/link";
import { ArtFrame } from "./art-frame";
import { TrackedLink } from "./tracked-link";
import { AMAZON_DISCLOSURE } from "@/lib/site";
import type { Freebie, Pick, Product } from "@/lib/database.types";
import { publicFileUrl } from "@/lib/content";

/* ── Freebie ─────────────────────────────────────────────────────────── */

export function FreebieCard({ item }: { item: Freebie }) {
  const file = publicFileUrl(item.file_path);
  const preview = publicFileUrl(item.preview_path);
  return (
    <article className="group">
      <div className="relative">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt={item.title}
            className="aspect-[4/5] w-full rounded-[6px] border border-ink/10 object-cover"
            loading="lazy"
          />
        ) : (
          <ArtFrame label={item.kind} tone={item.kind === "wallpaper" ? "paper" : "blush"} />
        )}
        <span className="absolute top-2 left-2 rounded-full bg-paper/95 px-2 py-0.5 font-heading text-[9px] tracking-[0.14em] text-red uppercase">
          free
        </span>
      </div>
      <h3 className="mt-3 font-heading text-[15px] leading-snug">{item.title}</h3>
      {item.description && <p className="mt-1 text-[13px] leading-relaxed text-ink/60">{item.description}</p>}
      <div className="mt-2.5">
        {file ? (
          <TrackedLink
            href={file}
            slug={item.slug}
            className="inline-flex min-h-9 items-center gap-1 font-heading text-[11px] tracking-[0.14em] text-red uppercase"
            target="_blank"
            rel="noopener"
          >
            Download
            <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
              <path d="M6 1.5v6M3.5 5.5 6 8l2.5-2.5M2 10h8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </TrackedLink>
        ) : (
          <span className="inline-flex min-h-9 items-center font-heading text-[11px] tracking-[0.14em] text-ink/35 uppercase">
            file coming soon
          </span>
        )}
      </div>
    </article>
  );
}

/* ── Product ─────────────────────────────────────────────────────────── */

export function ProductCard({ item, featured = false }: { item: Product; featured?: boolean }) {
  const img = publicFileUrl(item.image_path);
  return (
    <article className={featured ? "grid gap-5 sm:grid-cols-2 sm:items-center" : ""}>
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={img}
          alt={item.title}
          className="aspect-[4/5] w-full rounded-[6px] border border-ink/10 object-cover"
          loading="lazy"
        />
      ) : (
        <ArtFrame label="artwork placeholder" tone={featured ? "blush" : "paper"} />
      )}
      <div className={featured ? "" : "mt-3"}>
        <div className="flex items-baseline justify-between gap-3">
          <h3 className={`font-heading leading-snug ${featured ? "text-xl" : "text-[15px]"}`}>{item.title}</h3>
          {item.price_label && (
            <span className="shrink-0 font-heading text-[13px] tabular-nums text-ink/70">{item.price_label}</span>
          )}
        </div>
        {item.description && (
          <p className={`mt-1.5 leading-relaxed text-ink/60 ${featured ? "text-[14px]" : "text-[13px]"}`}>
            {item.description}
          </p>
        )}
        <TrackedLink
          href={item.checkout_url}
          slug={item.slug}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-6 font-heading text-[12px] tracking-[0.1em] text-paper uppercase transition-transform active:scale-[0.98]"
        >
          Buy
        </TrackedLink>
        <p className="mt-2 text-[11px] text-ink/40">Opens the shop&apos;s own checkout in a new tab.</p>
      </div>
    </article>
  );
}

/* ── Pick ────────────────────────────────────────────────────────────── */

const CATEGORY_LABEL: Record<Pick["category"], string> = {
  planner: "Planner",
  frame: "Frame",
  supply: "Art supply",
  other: "Other",
};

export function PickCard({ item }: { item: Pick }) {
  return (
    <article className="border-t border-ink/12 py-5">
      <p className="font-heading text-[10px] tracking-[0.2em] text-red uppercase">
        {CATEGORY_LABEL[item.category]}
        {item.store ? ` · ${item.store}` : ""}
      </p>
      <h3 className="mt-1.5 font-heading text-[16px] leading-snug">{item.title}</h3>
      <p className="mt-1.5 max-w-prose text-[13.5px] leading-relaxed text-ink/65">
        <span className="text-ink/40">My note — </span>
        {item.note}
      </p>
      <div className="mt-3">
        <TrackedLink
          href={item.url}
          slug={item.slug}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-ink/20 px-4 font-heading text-[11px] tracking-[0.12em] uppercase transition-colors hover:border-red hover:text-red"
        >
          {item.store ? `View at ${item.store}` : "View item"}
          <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
            <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </TrackedLink>
        {item.is_amazon && (
          <p className="mt-2 text-[11px] leading-relaxed text-ink/45">{AMAZON_DISCLOSURE}</p>
        )}
      </div>
    </article>
  );
}

/* ── Section heading ─────────────────────────────────────────────────── */

export function SectionHead({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
      <div>
        <p className="font-heading text-[10px] tracking-[0.22em] text-red uppercase">{eyebrow}</p>
        <h2 className="mt-1 font-heading text-[22px] leading-tight sm:text-[26px]">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="ink-link font-heading text-[11px] tracking-[0.14em] text-ink/60 uppercase">
      {children}
    </Link>
  );
}
