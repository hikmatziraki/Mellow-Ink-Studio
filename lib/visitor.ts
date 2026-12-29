/**
 * Who was reading, said plainly.
 *
 * Three facts, each from a real source, never from a guess:
 *
 *   country  the network the visit arrived on. The host reads it and hands it
 *            over in a header, so the studio never sees an address.
 *   device   the browser's own name for itself.
 *   browser  the same, narrowed to the program that opened the page.
 *
 * When a value did not arrive, the answer is `Not recorded`. An empty field is
 * a fact; a filled in guess is not, and the panel is not allowed to invent one.
 */

export const NOT_RECORDED = "Not recorded";

/** "T1" and the like are real codes, so they are kept rather than thrown away. */
type Named = Intl.DisplayNames | null;

let names: Named | undefined;

function regionNames(): Named {
  if (names !== undefined) return names;
  try {
    names = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    names = null;
  }
  return names;
}

/** An ISO country code into its English name. The code is the fallback, not a story. */
export function countryName(code?: string | null): string | null {
  const clean = code?.trim().toUpperCase();
  if (!clean || !/^[A-Z0-9]{2,3}$/.test(clean)) return null;
  const lookup = regionNames();
  if (!lookup) return clean;
  try {
    const name = lookup.of(clean);
    // Intl answers "Unknown Region" for a code it cannot place. That is not a
    // country, so it becomes the honest gap rather than a sentence in a table.
    if (!name || name === clean) return clean;
    if (/^unknown/i.test(name)) return null;
    return name;
  } catch {
    return clean;
  }
}

/** For a table: the name when there is one, otherwise the honest gap. */
export function countryLabel(code?: string | null): string {
  return countryName(code) ?? NOT_RECORDED;
}

/**
 * The three words the database itself allows, and only those. The table carries
 * a check that refuses anything else, written in lower case, so the value is
 * decided here in the same lower case and made pretty only when it is printed.
 */
export const DEVICE_VALUES = ["mobile", "tablet", "desktop"] as const;

export type DeviceValue = (typeof DEVICE_VALUES)[number];

export function deviceOf(ua?: string | null): DeviceValue | null {
  const text = ua?.trim();
  if (!text) return null;
  if (/ipad|tablet|playbook|silk|kindle/i.test(text)) return "tablet";
  // An Android tablet calls itself Android and leaves out the word Mobile.
  if (/android/i.test(text) && !/mobile/i.test(text)) return "tablet";
  if (/mobi|iphone|ipod|android|windows phone|blackberry|opera mini/i.test(text)) return "mobile";
  return "desktop";
}

/** The word for a reader: Mobile, Tablet, Desktop. */
export function deviceLabel(value?: string | null): string {
  const clean = value?.trim().toLowerCase();
  if (clean === "mobile") return "Mobile";
  if (clean === "tablet") return "Tablet";
  if (clean === "desktop") return "Desktop";
  return value?.trim() || NOT_RECORDED;
}

/** The program that rendered the page, in the order that keeps them apart. */
export function browserOf(ua?: string | null): string | null {
  const text = ua?.trim();
  if (!text) return null;
  if (/edgios|edga\/|edg\//i.test(text)) return "Edge";
  if (/opr\/|opera mini|opera\//i.test(text)) return "Opera";
  if (/samsungbrowser/i.test(text)) return "Samsung Internet";
  if (/yabrowser/i.test(text)) return "Yandex";
  if (/fxios|firefox\//i.test(text)) return "Firefox";
  if (/crios|chrome\/|chromium/i.test(text)) return "Chrome";
  if (/safari\//i.test(text)) return "Safari";
  return "Other browser";
}

/* ── the tables in the panel ──────────────────────────────────────────── */

export type VisitorEvent = {
  type: string;
  country?: string | null;
  device?: string | null;
  browser?: string | null;
};

export type VisitorRow = { label: string; visits: number };

function tally(events: VisitorEvent[], labelOf: (event: VisitorEvent) => string): VisitorRow[] {
  const map = new Map<string, number>();
  for (const event of events) {
    if (event.type !== "page_view") continue;
    const label = labelOf(event);
    map.set(label, (map.get(label) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([label, visits]) => ({ label, visits }))
    .sort((a, b) => b.visits - a.visits || a.label.localeCompare(b.label));
}

/** Page views per country. `Not recorded` stays in, so the rows add up to the total. */
export function countryRows(events: VisitorEvent[]): VisitorRow[] {
  return tally(events, (event) => countryLabel(event.country));
}

export function deviceRows(events: VisitorEvent[]): VisitorRow[] {
  return tally(events, (event) => deviceLabel(event.device));
}

export function browserRows(events: VisitorEvent[]): VisitorRow[] {
  return tally(events, (event) => event.browser?.trim() || NOT_RECORDED);
}

/* ── one visit, turned into one row ───────────────────────────────────── */

/** Every column this route may write. Nothing else may appear in a row. */
export const EVENT_COLUMNS = [
  "type",
  "slug",
  "meta",
  "path",
  "referrer_host",
  "utm_source",
  "utm_medium",
  "country",
  "device",
  "browser",
] as const;

export type EventRow = {
  type: string;
  slug: string | null;
  meta: Record<string, unknown> | null;
  path: string | null;
  referrer_host: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  country: string | null;
  device: string | null;
  browser: string | null;
};

export const ALLOWED_TYPES = new Set(["page_view", "download", "outbound_click", "signup"]);

function text(value: unknown, limit: number): string | null {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, limit) : null;
}

function header(req: Request, name: string): string | null {
  const value = req.headers.get(name);
  return value && value.trim() ? value.trim() : null;
}

/** The browser's own name for itself, where the device and browser come from. */
export function userAgentOf(req: Request): string | null {
  return header(req, "user-agent");
}

/**
 * The country is read from the network the visit came in on, before the page
 * ever loads, and the host hands it to the route in a header. Only the two letter
 * code is kept. The address behind it is never read and never stored.
 */
export function countryOf(req: Request): string | null {
  const raw =
    header(req, "x-vercel-ip-country") ??
    header(req, "cf-ipcountry") ??
    header(req, "x-country") ??
    null;
  const code = raw?.toUpperCase();
  return code && /^[A-Z0-9]{2}$/.test(code) ? code : null;
}

/** The body a browser sent, read defensively. A bad type means no row at all. */
export function eventRow(body: unknown, req: Request): EventRow | null {
  const { type, slug, meta, path, ref, utmSource, utmMedium } = (body ?? {}) as {
    type?: unknown;
    slug?: unknown;
    meta?: unknown;
    path?: unknown;
    ref?: unknown;
    utmSource?: unknown;
    utmMedium?: unknown;
  };

  if (typeof type !== "string" || !ALLOWED_TYPES.has(type)) return null;

  const safeSlug = typeof slug === "string" ? slug.slice(0, 120) : null;
  const safeMeta =
    meta && typeof meta === "object" && !Array.isArray(meta)
      ? (JSON.parse(JSON.stringify(meta).slice(0, 1000)) as Record<string, unknown>)
      : null;
  const userAgent = userAgentOf(req);

  return {
    type,
    slug: safeSlug,
    meta: safeMeta,
    path: text(path, 300),
    referrer_host: text(ref, 120),
    utm_source: text(utmSource, 80),
    utm_medium: text(utmMedium, 80),
    country: countryOf(req),
    device: deviceOf(userAgent),
    browser: browserOf(userAgent),
  };
}

function omit<T extends object, K extends keyof T>(row: T, keys: K[]): Omit<T, K> {
  const copy = { ...row };
  for (const key of keys) delete copy[key];
  return copy;
}

/**
 * The same visit, said with fewer columns, for the moment after a new column has
 * been added to the database but the database has not caught up with its own
 * cache yet. The keys are left out rather than sent as null, because the whole
 * point is that the database does not know the name.
 *
 * A visit that loses its country is still a visit. A visit thrown away is a lie
 * about how many people came.
 */
export function fallbackRows(row: EventRow): Partial<EventRow>[] {
  const withoutPlace = omit(row, ["country", "device", "browser"]);
  const bare = omit(withoutPlace, ["path", "referrer_host", "utm_source", "utm_medium"]);
  return [row, withoutPlace, bare];
}
