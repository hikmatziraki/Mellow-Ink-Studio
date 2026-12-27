import { supabasePublic } from "@/lib/supabase-server";
import type { Pick } from "@/lib/database.types";

/**
 * Public reads for the artwork.
 *
 * Everything the studio publishes is free. The files themselves are served
 * from public/files by this site, and the previews in public/previews are
 * drawn by scripts/build-printables.mjs from the same geometry as the PDF —
 * so what you see on the page is a sheet you can print, not a mock-up.
 * Rows in Supabase win over the seeds below; the seeds keep the site whole
 * if the database is unreachable.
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
  /** a path under public/ (starts with a slash) or an object in the bucket */
  download_path: string | null;
  is_published: boolean;
  position: number;
  /** which drawing the plate falls back to when there is no preview yet */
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

type Seed = Omit<
  ArtworkImage,
  "id" | "collection_id" | "type" | "button_url" | "price_label" | "is_published"
>;

const seedImages: ArtworkImage[] = (
  [
    {
      slug: "january-2027",
      title: "January 2027",
      description:
        "The first sheet of the year, ruled by hand. A4 and US Letter in one file. Print at 100%.",
      alt_text: "An undated January 2027 calendar page ruled in fine ink lines, weekends in red",
      tags: ["calendar", "printable", "year"],
      preview_path: "/previews/january-2027.png",
      preview_small_path: null,
      download_path: "/files/january-2027.pdf",
      study: "calendar",
      position: 1,
    },
    {
      slug: "sleeping-cat-tracker",
      title: "Sleeping cat tracker",
      description: "One line for every day you kept it. Thirty-one days, undated, so any month works.",
      alt_text: "A habit tracker sheet of thirty-one ruled lines with a small sleeping cat",
      tags: ["tracker", "habits", "cat"],
      preview_path: "/previews/sleeping-cat-tracker.png",
      preview_small_path: null,
      download_path: "/files/sleeping-cat-tracker.pdf",
      study: "tracker",
      position: 2,
    },
    {
      slug: "quiet-week-planner",
      title: "The week",
      description: "Seven lined days and a margin for notes. No dates: start it on any Monday.",
      alt_text: "An undated weekly planner page with seven ruled days and a notes margin",
      tags: ["planner", "week", "printable"],
      preview_path: "/previews/quiet-week-planner.png",
      preview_small_path: null,
      download_path: "/files/quiet-week-planner.pdf",
      study: "calendar",
      position: 3,
    },
    {
      slug: "slow-days-print-set",
      title: "Slow Days: three prints",
      description:
        "Three pages to hang: the cat, a cup, and one long breath. Print them at home, or take the file to a shop.",
      alt_text: "Three line-art prints: a sleeping cat, a cup and one long wavy line",
      tags: ["prints", "cat", "set"],
      preview_path: "/previews/slow-days-print-set.png",
      preview_small_path: null,
      download_path: "/files/slow-days-print-set.pdf",
      study: "print",
      position: 4,
    },
    {
      slug: "cat-sticker-sheet",
      title: "Sleeping cat stickers",
      description: "Twelve cats on one sheet, in various states of not caring. Cut on the dashes.",
      alt_text: "A sticker sheet of twelve small sleeping cat drawings inside dashed circles",
      tags: ["stickers", "cat", "paper"],
      preview_path: "/previews/cat-sticker-sheet.png",
      preview_small_path: null,
      download_path: "/files/cat-sticker-sheet.pdf",
      study: "sticker",
      position: 5,
    },
    {
      slug: "blush-paper-wallpaper",
      title: "Blush paper",
      description: "A blush sheet for your phone. Save it to your photos and set it as wallpaper.",
      alt_text: "A blush pink phone wallpaper with the sleeping cat drawn in one ink line",
      tags: ["wallpaper", "phone", "blush"],
      preview_path: "/previews/blush-paper-wallpaper.png",
      preview_small_path: null,
      download_path: "/files/blush-paper-wallpaper.png",
      study: "wallpaper",
      position: 6,
    },
    {
      slug: "ink-line-desktop",
      title: "Ink line, wide",
      description: "One line across a pale screen, almost empty on purpose. 2560 × 1440.",
      alt_text: "A wide pale desktop wallpaper with the cat and one long ink line",
      tags: ["wallpaper", "desktop", "ink"],
      preview_path: "/previews/ink-line-desktop.png",
      preview_small_path: null,
      download_path: "/files/ink-line-desktop.png",
      study: "wallpaper",
      position: 7,
    },
  ] satisfies Seed[]
).map((seed) => ({
  ...seed,
  id: `seed-img-${seed.position}`,
  // the two sets: everything printed is Paper, the two wallpapers are Screens
  collection_id: seed.study === "wallpaper" ? "seed-col-2" : "seed-col-1",
  type: "free" as ImageKind,
  button_url: null,
  price_label: null,
  is_published: true,
}));

const seedCollections: Collection[] = [
  {
    id: "seed-col-1",
    slug: "paper",
    title: "Paper",
    description:
      "Five pages to print: a calendar, a tracker, a weekly planner, three prints and a sheet of stickers.",
    cover_image_id: "seed-img-1",
    position: 1,
  },
  {
    id: "seed-col-2",
    slug: "screens",
    title: "Screens",
    description: "Two wallpapers, one for a phone and one for a desk. Save the file, set it as wallpaper.",
    cover_image_id: "seed-img-6",
    position: 2,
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

/**
 * A file path from the database or a seed. Anything starting with a slash is
 * served by this site from public/; anything else is an object in the
 * Supabase `public` bucket.
 */
export function publicAssetUrl(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("/")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/public/${path.replace(/^\/+/, "")}`;
}

/** What to tell somebody about the file they are about to take. */
export function fileNote(study: Study): string {
  if (study === "wallpaper") return "PNG. Save it to your photos and set it as your wallpaper.";
  return "PDF for A4 and US Letter, print at 100%. Personal use only, not for resale.";
}

/** Letters after the dot, for the small "what you get" line. */
export function fileKind(path: string | null): string {
  if (!path) return "file";
  const ext = path.split(".").pop()?.toLowerCase();
  return ext === "pdf" ? "PDF" : ext === "png" ? "PNG" : "file";
}
