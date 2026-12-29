/**
 * Where a file lives, and how a link asks for it.
 *
 * Kept apart from `lib/studio.ts` on purpose: nothing here touches the database
 * or the environment at import time, so the plain checks can call it directly.
 */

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

/** The name a file saves under: the last part of its path, nothing invented. */
export function downloadFileName(path: string | null): string | null {
  if (!path) return null;
  const name = path.split("?")[0].split("/").filter(Boolean).pop();
  return name && name.includes(".") ? name : null;
}

/**
 * The address a download link should point at.
 *
 * A file that lives on this site is sent with `content-disposition: attachment`
 * (see the header rule in `next.config.ts`), so the browser saves it instead of
 * opening it. A file in Supabase Storage needs `?download=` in the address
 * instead, which is the same thing said in the way that storage understands.
 * Either way the last word is the server's, not the browser's guess.
 */
export function publicDownloadUrl(path: string | null): string | null {
  const url = publicAssetUrl(path);
  if (!url) return null;
  // A name with a space in it is legal in storage and not legal in an address,
  // so the space is written the way an address writes it.
  const safe = url.replace(/ /g, "%20");
  if (path?.startsWith("/")) return safe;
  const name = downloadFileName(path) ?? "file";
  return `${safe}?download=${encodeURIComponent(name)}`;
}

/**
 * Letters after the dot, said the way the file is talked about. The studio owner
 * can send a JPG from a phone, so the page has to read the letters rather than
 * assume a PDF.
 */
export function fileKind(path: string | null): string {
  const ext = path?.split("?")[0].split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "PDF";
  if (ext === "png") return "PNG";
  if (ext === "jpg" || ext === "jpeg") return "JPG";
  if (ext === "webp") return "WebP";
  return "file";
}

/** One line about the file, honest about which letters it has. */
export function fileFormatLine(path: string | null): string {
  const kind = fileKind(path);
  if (kind === "PDF") return "PDF, ready to print";
  if (kind === "file") return "Ready to save";
  return `${kind}, ready to save`;
}
