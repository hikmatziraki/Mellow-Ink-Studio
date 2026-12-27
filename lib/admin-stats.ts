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
