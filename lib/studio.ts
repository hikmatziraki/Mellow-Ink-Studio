import { supabasePublic } from "@/lib/supabase-server";
import type { Pick } from "@/lib/database.types";

/**
 * Public reads for the artwork.
 *
 * The schema exists in Supabase (images, collections, picks, settings).
 * Until the studio uploads real scans, the fallbacks below keep the page
 * honest: they describe the work that is coming, and every plate on screen
 * is drawn in SVG by us — never a stock photo or a borrowed illustration.
 */

export type ImageKind = "free" | "paid" | "affiliate";

export type ArtworkImage = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  alt_text: string;
  tags: string[];
  collection_id: string | null;
  type: ImageKind;
  button_url: string | null;
  price_label: string | null;
  preview_path: string | null;
  preview_small_path: string | null;
  /** public PDF/PNG in the `public` storage bucket, when the file exists */
  download_path: string | null;
  is_published: boolean;
  position: number;
  /** placeholder drawing to show while no file is uploaded yet */
  study: Study;
};

export type Study = "calendar" | "tracker" | "wallpaper" | "print" | "sticker";

export type Collection = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_image_id: string | null;
  position: number;
};

const seedImages: ArtworkImage[] = [
  {
    id: "seed-img-1",
    slug: "january-2027",
    title: "January 2027",
    description:
      "Twelve undated pages, one per month, ruled by hand. Print at 100% on A4 or US Letter.",
    alt_text: "An undated tear-off calendar page for January 2027 ruled in fine ink lines",
    tags: ["calendar", "new year", "printable"],
    collection_id: "seed-col-1",
    type: "free",
    button_url: null,
    price_label: null,
    preview_path: null,
    preview_small_path: null,
    download_path: null,
    is_published: true,
    position: 1,
    study: "calendar",
  },
  {
    id: "seed-img-2",
    slug: "sleeping-cat-tracker",
    title: "Sleeping cat tracker",
    description: "One line for every good day. Miso naps until the month fills up.",
    alt_text: "A habit tracker sheet with a small sleeping cat drawn in one ink line",
    tags: ["tracker", "cat", "habits"],
    collection_id: "seed-col-1",
    type: "free",
    button_url: null,
    price_label: null,
    preview_path: null,
    preview_small_path: null,
    download_path: null,
    is_published: true,
    position: 2,
    study: "tracker",
  },
  {
    id: "seed-img-3",
    slug: "blush-paper-wallpaper",
    title: "Blush paper",
    description: "A blush sheet for your phone. Save it to your photos and set it as wallpaper.",
    alt_text: "A blush pink phone wallpaper with a single fine ink line across it",
    tags: ["wallpaper", "phone", "blush"],
    collection_id: "seed-col-2",
    type: "free",
    button_url: null,
    price_label: null,
    preview_path: null,
    preview_small_path: null,
    download_path: null,
    is_published: true,
    position: 3,
    study: "wallpaper",
  },
  {
    id: "seed-img-4",
    slug: "slow-days-print-set",
    title: "Slow Days: three prints",
    description:
      "Three small prints: the sleeping cat, a kettle, and one long breath. Posted flat from the studio.",
    alt_text: "Three small line-art prints laid out on a warm paper background",
    tags: ["prints", "cat", "set"],
    collection_id: "seed-col-3",
    type: "paid",
    button_url: null,
    price_label: "$32",
    preview_path: null,
    preview_small_path: null,
    download_path: null,
    is_published: true,
    position: 4,
    study: "print",
  },
  {
    id: "seed-img-5",
    slug: "cat-sticker-sheet",
    title: "Sleeping cat stickers",
    description: "Twelve matte stickers of the cat in various states of not caring.",
    alt_text: "A sticker sheet of twelve small sleeping cat drawings",
    tags: ["stickers", "cat", "paper"],
    collection_id: "seed-col-3",
    type: "paid",
    button_url: null,
    price_label: "$9",
    preview_path: null,
    preview_small_path: null,
    download_path: null,
    is_published: true,
    position: 5,
    study: "sticker",
  },
];

const seedCollections: Collection[] = [
  {
    id: "seed-col-1",
    slug: "january-2027",
    title: "January 2027",
    description: "The tear-off calendar and the tracker that goes with it. Free, always.",
    cover_image_id: "seed-img-1",
    position: 1,
  },
  {
    id: "seed-col-2",
    slug: "paper-studies",
    title: "Paper studies",
    description: "Wallpapers made from the same sheets I draw on.",
    cover_image_id: "seed-img-3",
    position: 2,
  },
  {
    id: "seed-col-3",
    slug: "prints",
    title: "Prints & paper goods",
    description: "Small runs, printed and packed by hand.",
    cover_image_id: "seed-img-4",
    position: 3,
  },
];

const seedPicks: Pick[] = [
  {
    id: "seed-pick-1",
    slug: "undated-planner",
    title: "Undated weekly planner",
    note: "I draw in its margins. Undated, so a skipped week doesn't stare back at me.",
    category: "planner",
    store: "Example Store",
    url: "https://example.com/planner",
    image_path: null,
    is_amazon: false,
    is_published: true,
    sort_order: 1,
    created_at: "",
  },
  {
    id: "seed-pick-2",
    slug: "oak-frame-a4",
    title: "Thin oak A4 frame",
    note: "My lines look softer in it than behind black metal.",
    category: "frame",
    store: "Example Store",
    url: "https://example.com/frame",
    image_path: null,
    is_amazon: false,
    is_published: true,
    sort_order: 2,
    created_at: "",
  },
  {
    id: "seed-pick-3",
    slug: "brush-pen-01",
    title: "Brush pen, 0.1",
    note: "The only pen I outline with. Dries fast, so my left hand doesn't smudge it.",
    category: "supply",
    store: "Amazon",
    url: "https://www.amazon.com/",
    image_path: null,
    is_amazon: true,
    is_published: true,
    sort_order: 3,
    created_at: "",
  },
];

const STUDIES: Study[] = ["calendar", "tracker", "wallpaper", "print", "sticker"];

export function isStudy(value: unknown): value is Study {
  return typeof value === "string" && (STUDIES as string[]).includes(value);
}

/** The drawing belongs to the artwork row now; fall back for older rows. */
function studyFor(row: { study?: unknown; type?: string }): Study {
  if (isStudy(row.study)) return row.study;
  return row.type === "free" ? "calendar" : "print";
}

export async function getImages(): Promise<ArtworkImage[]> {
  const sb = supabasePublic();
  if (!sb) return seedImages;
  const { data, error } = await sb
    .from("images")
    .select(
      "id,slug,title,description,alt_text,tags,collection_id,type,button_url,price_label,preview_path,preview_small_path,download_path,is_published,position,study",
    )
    .eq("is_published", true)
    .order("position", { ascending: true });
  if (error) return seedImages;
  if (!data?.length) return seedImages;
  return (data as Omit<ArtworkImage, "study">[]).map((row) => ({
    ...row,
    study: studyFor(row as { study?: unknown; type?: string }),
  }));
}

/** One piece, by slug, for its own page. */
export async function getImageBySlug(slug: string): Promise<ArtworkImage | null> {
  const all = await getImages();
  return all.find((image) => image.slug === slug) ?? null;
}

export async function getCollections(): Promise<Collection[]> {
  const sb = supabasePublic();
  if (!sb) return seedCollections;
  const { data, error } = await sb
    .from("collections")
    .select("id,slug,title,description,cover_image_id,position")
    .eq("is_published", true)
    .order("position", { ascending: true });
  if (error) return seedCollections;
  if (!data?.length) return seedCollections;
  return data as Collection[];
}

export async function getStudioPicks(): Promise<Pick[]> {
  const sb = supabasePublic();
  if (!sb) return seedPicks;
  const { data, error } = await sb
    .from("picks")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) return seedPicks;
  if (!data?.length) return seedPicks;
  return data as Pick[];
}

export function coverFor(collection: Collection, images: ArtworkImage[]) {
  return (
    images.find((i) => i.id === collection.cover_image_id) ??
    images.find((i) => i.collection_id === collection.id) ??
    images[0]
  );
}

export function imagesIn(collection: Collection, images: ArtworkImage[]) {
  return images.filter((i) => i.collection_id === collection.id);
}
