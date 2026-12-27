export const SITE = {
  name: "MellowInk Studio",
  short: "MellowInk",
  tagline: "Free printables and small paper goods, drawn in one ink line.",
  email: "hello@mellowink.studio",
  instagram: "https://instagram.com/mellowink.studio",
} as const;

/**
 * Only routes that exist are linked. Collections and the image pages join
 * this list once their pages are built — no dead links, ever.
 */
export const NAV = [
  { href: "/freebies", label: "Free pages" },
  { href: "/shop", label: "Shop" },
  { href: "/picks", label: "Picks" },
  { href: "/about", label: "About" },
] as const;

export const AMAZON_DISCLOSURE =
  "As an Amazon Associate I earn from qualifying purchases.";
