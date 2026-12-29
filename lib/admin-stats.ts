/**
 * The studio's numbers, counted in Kabul time.
 *
 * Every date here is bucketed by Asia/Kabul, because that is the day the
 * studio actually lives in. A download at 23:30 Kabul belongs to that day,
 * not to the next one in UTC.
 */

export const KABUL_TZ = "Asia/Kabul";

export type EventLike = {
  type: string;
  slug: string | null;
  created_at: string;
};

/** YYYY-MM-DD as seen in Kabul. */
export function kabulDay(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: KABUL_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** "Sat 27 Dec", in Kabul. No punctuation that the copy rule bans. */
export function kabulLabel(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: KABUL_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

/** "27 Dec 2026, 14:05", in Kabul. */
export function kabulMoment(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const day = new Intl.DateTimeFormat("en-GB", {
    timeZone: KABUL_TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: KABUL_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${day}, ${time}`;
}

export type DayBucket = {
  key: string;
  label: string;
  views: number;
  downloads: number;
  clicks: number;
  signups: number;
};

function emptyBucket(key: string): DayBucket {
  return {
    key,
    label: kabulLabel(`${key}T12:00:00Z`),
    views: 0,
    downloads: 0,
    clicks: 0,
    signups: 0,
  };
}

/**
 * The last `days` days in Kabul, oldest first, with the quiet days kept in.
 * A gap in a chart is information, so the gaps are drawn.
 */
export function dailySeries(events: EventLike[], days: number, now = new Date()): DayBucket[] {
  const buckets: DayBucket[] = [];
  const byKey = new Map<string, DayBucket>();

  for (let i = days - 1; i >= 0; i -= 1) {
    const when = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = kabulDay(when);
    const bucket = byKey.get(key) ?? emptyBucket(key);
    byKey.set(key, bucket);
    buckets.push(bucket);
  }

  for (const event of events) {
    const key = kabulDay(event.created_at);
    const bucket = byKey.get(key);
    if (!bucket) continue;
    if (event.type === "page_view") bucket.views += 1;
    if (event.type === "download") bucket.downloads += 1;
    if (event.type === "outbound_click") bucket.clicks += 1;
    if (event.type === "signup") bucket.signups += 1;
  }

  return buckets;
}

export type PageRow = { slug: string; views: number; downloads: number; clicks: number };

/** Anything that happened per page, busiest first. */
export function pageRows(events: EventLike[]): PageRow[] {
  const map = new Map<string, PageRow>();
  for (const event of events) {
    if (!event.slug) continue;
    const row = map.get(event.slug) ?? { slug: event.slug, views: 0, downloads: 0, clicks: 0 };
    if (event.type === "page_view") row.views += 1;
    if (event.type === "download") row.downloads += 1;
    if (event.type === "outbound_click") row.clicks += 1;
    map.set(event.slug, row);
  }
  return [...map.values()].sort(
    (a, b) => b.downloads + b.clicks + b.views - (a.downloads + a.clicks + a.views),
  );
}

export function totals(events: EventLike[]) {
  const sum = { views: 0, downloads: 0, clicks: 0, signups: 0 };
  for (const event of events) {
    if (event.type === "page_view") sum.views += 1;
    if (event.type === "download") sum.downloads += 1;
    if (event.type === "outbound_click") sum.clicks += 1;
    if (event.type === "signup") sum.signups += 1;
  }
  return sum;
}

/** The busiest number in a series, used to scale the bars. A zero never divides. */
export function peak(buckets: DayBucket[]): number {
  return Math.max(1, ...buckets.map((b) => b.views + b.downloads + b.clicks + b.signups));
}

/* ── where the visits came from ───────────────────────────────────────── */

export type SourceEvent = {
  type: string;
  referrer_host?: string | null;
  utm_source?: string | null;
};

export type SourceRow = { label: string; visits: number };

/**
 * One name per place a visit came from.
 *
 * A tag on the link wins, because the studio put it there on purpose. Next comes
 * the host the browser reported. Anything else is a visit with no trail, and
 * that is called Direct, not invented into a channel.
 */
const KNOWN: Record<string, string> = {
  "pinterest.com": "Pinterest",
  "www.pinterest.com": "Pinterest",
  "pinterest.co.uk": "Pinterest",
  "instagram.com": "Instagram",
  "l.instagram.com": "Instagram",
  "facebook.com": "Facebook",
  "l.facebook.com": "Facebook",
  "lm.facebook.com": "Facebook",
  "t.co": "X",
  "x.com": "X",
  "twitter.com": "X",
  "t.me": "Telegram",
  "telegram.org": "Telegram",
  "web.telegram.org": "Telegram",
  "whatsapp.com": "WhatsApp",
  "chat.whatsapp.com": "WhatsApp",
  "linkedin.com": "LinkedIn",
  "lnkd.in": "LinkedIn",
  "google.com": "Google",
  "www.google.com": "Google",
  "bing.com": "Bing",
  "duckduckgo.com": "DuckDuckGo",
  "reddit.com": "Reddit",
  "tumblr.com": "Tumblr",
  "youtube.com": "YouTube",
  "threads.net": "Threads",
  "bsky.app": "Bluesky",
};

export function sourceLabel(event: SourceEvent): string {
  const tagged = event.utm_source?.trim().toLowerCase();
  if (tagged) {
    if (tagged === "pin" || tagged === "pinterest") return "Pinterest";
    if (tagged === "share") return "Shared link";
    if (tagged === "link") return "Shared link";
    if (tagged === "newsletter" || tagged === "email") return "Email";
    return tagged.charAt(0).toUpperCase() + tagged.slice(1);
  }

  const host = event.referrer_host?.trim().toLowerCase();
  if (!host) return "Direct";
  const clean = host.replace(/^www\./, "");
  return KNOWN[host] ?? KNOWN[clean] ?? clean;
}

/** Visits per source, busiest first, Direct kept because it is a real answer. */
export function sourceRows(events: SourceEvent[]): SourceRow[] {
  const map = new Map<string, number>();
  for (const event of events) {
    if (event.type !== "page_view") continue;
    const label = sourceLabel(event);
    map.set(label, (map.get(label) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([label, visits]) => ({ label, visits }))
    .sort((a, b) => b.visits - a.visits);
}

/** The tag the studio puts on a link it hands out, so the visit can be named later. */
export function taggedUrl(url: string, source: string, medium: string): string {
  const shape = new URL(url);
  shape.searchParams.set("utm_source", source);
  shape.searchParams.set("utm_medium", medium);
  return shape.toString();
}
