import { supabasePublic } from "@/lib/supabase-server";
import type { Freebie, Pick, Product } from "@/lib/database.types";

/**
 * Public content reads. If Supabase is not connected yet (no env vars),
 * or a query fails, we fall back to the seed content below so the site
 * always renders. Existing artwork is placeholder art — never photos of
 * products, never copyrighted characters.
 */

const seedFreebies: Freebie[] = [
  {
    id: "seed-1",
    slug: "january-2027",
    title: "January 2027 — A year of small pages",
    description:
      "Twelve calm pages, one per month. Print at A4 or US Letter and tear the days away as they pass.",
    kind: "calendar",
    month_label: "Jan 2027",
    file_path: null,
    preview_path: null,
    is_published: true,
    sort_order: 1,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "seed-2",
    slug: "sleeping-cat-tracker",
    title: "Sleeping cat habit tracker",
    description: "One line per good day. The cat naps until the month is full.",
    kind: "tracker",
    month_label: "Undated",
    file_path: null,
    preview_path: null,
    is_published: true,
    sort_order: 2,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "seed-3",
    slug: "blush-paper-wallpaper",
    title: "Blush paper phone wallpaper",
    description: "A quiet blush sheet with a single ink line. 1170 × 2532.",
    kind: "wallpaper",
    month_label: null,
    file_path: null,
    preview_path: null,
    is_published: true,
    sort_order: 3,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "seed-4",
    slug: "ink-line-desktop",
    title: "Ink line desktop wallpaper",
    description: "Wide, pale, and almost empty — on purpose. 2560 × 1440.",
    kind: "wallpaper",
    month_label: null,
    file_path: null,
    preview_path: null,
    is_published: true,
    sort_order: 4,
    created_at: "2026-12-01T00:00:00Z",
  },
];

const seedProducts: Product[] = [
  {
    id: "seed-p1",
    slug: "slow-days-print-set",
    title: "Slow Days — three line-art prints",
    description:
      "Three A5 giclée prints on warm cotton paper: the sleeping cat, a kettle, and one long breath. Shipped rolled in a tube.",
    price_label: "$32",
    image_path: null,
    checkout_url: "https://example.com/checkout/slow-days",
    is_published: true,
    sort_order: 1,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "seed-p2",
    slug: "cat-sticker-sheet",
    title: "Sleeping cat sticker sheet",
    description: "Twelve matte stickers of the cat in various states of not caring.",
    price_label: "$9",
    image_path: null,
    checkout_url: "https://example.com/checkout/stickers",
    is_published: true,
    sort_order: 2,
    created_at: "2026-12-01T00:00:00Z",
  },
];

const seedPicks: Pick[] = [
  {
    id: "seed-k1",
    slug: "undated-planner",
    title: "Undated weekly planner",
    note: "I draw in the margins of this one. Undated, so a skipped week doesn't stare at me.",
    category: "planner",
    store: "Example Store",
    url: "https://example.com/planner",
    image_path: null,
    is_amazon: false,
    is_published: true,
    sort_order: 1,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "seed-k2",
    slug: "oak-frame-a4",
    title: "Thin oak A4 frame",
    note: "Warm oak, 12 mm profile. My ink lines look softer in it than in black metal.",
    category: "frame",
    store: "Example Store",
    url: "https://example.com/frame",
    image_path: null,
    is_amazon: false,
    is_published: true,
    sort_order: 2,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "seed-k3",
    slug: "brush-pen-01",
    title: "Brush pen, 0.1 nib",
    note: "The only pen I use for outlines. Dries fast, so my left hand doesn't smear it.",
    category: "supply",
    store: "Amazon",
    url: "https://www.amazon.com/",
    image_path: null,
    is_amazon: true,
    is_published: true,
    sort_order: 3,
    created_at: "2026-12-01T00:00:00Z",
  },
];

export async function getFreebies(): Promise<Freebie[]> {
  const sb = supabasePublic();
  if (!sb) return seedFreebies;
  const { data, error } = await sb
    .from("freebies")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) return seedFreebies;
  return (data ?? []) as Freebie[];
}

export async function getProducts(): Promise<Product[]> {
  const sb = supabasePublic();
  if (!sb) return seedProducts;
  const { data, error } = await sb
    .from("products")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) return seedProducts;
  return (data ?? []) as Product[];
}

export async function getPicks(): Promise<Pick[]> {
  const sb = supabasePublic();
  if (!sb) return seedPicks;
  const { data, error } = await sb
    .from("picks")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) return seedPicks;
  return (data ?? []) as Pick[];
}

/** Public URL for a storage object in the `freebies` bucket. */
/** Files in the current `public` bucket (free PDFs and PNGs). */
export function publicAssetUrl(path: string | null): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || !path) return null;
  return `${base}/storage/v1/object/public/public/${path.replace(/^\/+/, "")}`;
}

export function publicFileUrl(path: string | null): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || !path) return null;
  return `${base}/storage/v1/object/public/freebies/${path.replace(/^\/+/, "")}`;
}
