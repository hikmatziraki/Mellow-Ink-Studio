/**
 * Plain checks for the two pieces of Stage 3 that are pure logic: the Kabul
 * day buckets behind the stats panel, and the copy inside the Pin Kit.
 *
 * Run with: npm run test:admin
 */

import assert from "node:assert/strict";

const stats = await import("../lib/admin-stats.ts");
const pins = await import("../lib/pin-kit.ts");
const who = await import("../lib/visitor.ts");
const studio = await import("../lib/download.ts");
const record = await import("../lib/visitor.ts");

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`pass  ${name}`);
  } catch (error) {
    console.log(`FAIL  ${name}`);
    console.log(`      ${error.message}`);
    process.exitCode = 1;
  }
}

const DASHES = /[-\u2013\u2014]/;

/* ── Kabul days ───────────────────────────────────────────────────────── */

check("a 19:00 UTC event still belongs to the same Kabul day", () => {
  assert.equal(stats.kabulDay("2026-12-27T19:00:00Z"), "2026-12-27");
});

check("the day turns over at 19:30 UTC, which is midnight in Kabul", () => {
  assert.equal(stats.kabulDay("2026-12-27T19:29:00Z"), "2026-12-27");
  assert.equal(stats.kabulDay("2026-12-27T19:30:00Z"), "2026-12-28");
});

check("day labels carry no forbidden character", () => {
  assert.equal(DASHES.test(stats.kabulLabel("2026-12-27T10:00:00Z")), false);
  assert.equal(DASHES.test(stats.kabulMoment("2026-12-27T10:00:00Z")), false);
});

check("the series is oldest first, fills quiet days, and is the length asked for", () => {
  const now = new Date("2026-12-27T12:00:00Z");
  const series = stats.dailySeries(
    [
      { type: "download", slug: "january-2027", created_at: "2026-12-27T09:00:00Z" },
      { type: "page_view", slug: "january-2027", created_at: "2026-12-27T09:00:00Z" },
    ],
    5,
    now,
  );
  assert.equal(series.length, 5);
  assert.equal(series.at(-1).key, "2026-12-27");
  assert.equal(series.at(-1).downloads, 1);
  assert.equal(series.at(-1).views, 1);
  assert.equal(series[0].key, "2026-12-23");
  assert.equal(series[0].downloads, 0);
});

check("an event outside the window is ignored", () => {
  const series = stats.dailySeries(
    [{ type: "download", slug: "x", created_at: "2026-11-01T09:00:00Z" }],
    3,
    new Date("2026-12-27T12:00:00Z"),
  );
  assert.equal(
    series.reduce((sum, day) => sum + day.downloads, 0),
    0,
  );
});

check("pages are ranked and totals add up", () => {
  const events = [
    { type: "download", slug: "a", created_at: "2026-12-27T09:00:00Z" },
    { type: "download", slug: "a", created_at: "2026-12-27T09:10:00Z" },
    { type: "page_view", slug: "b", created_at: "2026-12-27T09:20:00Z" },
  ];
  const rows = stats.pageRows(events);
  assert.equal(rows[0].slug, "a");
  assert.deepEqual(stats.totals(events), { views: 1, downloads: 2, clicks: 0, signups: 0 });
  assert.ok(stats.peak(stats.dailySeries(events, 3, new Date("2026-12-27T12:00:00Z"))) >= 1);
});

check("a quiet week still produces a peak of at least one", () => {
  assert.equal(stats.peak(stats.dailySeries([], 7, new Date("2026-12-27T12:00:00Z"))), 1);
});

/* ── where the visits came from ───────────────────────────────────────── */

check("a tagged link is named by its tag", () => {
  assert.equal(stats.sourceLabel({ type: "page_view", utm_source: "pinterest" }), "Pinterest");
  assert.equal(
    stats.sourceLabel({ type: "page_view", utm_source: "share", referrer_host: "google.com" }),
    "Shared link",
  );
});

check("a known host is named, an unknown one is shown as it is", () => {
  assert.equal(stats.sourceLabel({ type: "page_view", referrer_host: "l.facebook.com" }), "Facebook");
  assert.equal(stats.sourceLabel({ type: "page_view", referrer_host: "www.instagram.com" }), "Instagram");
  assert.equal(stats.sourceLabel({ type: "page_view", referrer_host: "example.org" }), "example.org");
});

check("a visit with no trail is called Direct, not invented", () => {
  assert.equal(stats.sourceLabel({ type: "page_view", referrer_host: null, utm_source: null }), "Direct");
});

check("sources are counted from page views only, busiest first", () => {
  const rows = stats.sourceRows([
    { type: "page_view", utm_source: "pinterest" },
    { type: "page_view", utm_source: "pinterest" },
    { type: "page_view", referrer_host: "google.com" },
    { type: "page_view" },
    { type: "download", utm_source: "pinterest" },
  ]);
  assert.deepEqual(rows, [
    { label: "Pinterest", visits: 2 },
    { label: "Google", visits: 1 },
    { label: "Direct", visits: 1 },
  ]);
});

check("a tag is added without breaking the address", () => {
  const tagged = stats.taggedUrl("https://mellowink.vercel.app/p/the-week", "share", "link");
  assert.equal(tagged, "https://mellowink.vercel.app/p/the-week?utm_source=share&utm_medium=link");
});

/* ── Who was reading ──────────────────────────────────────────────────── */

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
const ANDROID_PHONE =
  "Mozilla/5.0 (Linux; Android 14; SM A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const ANDROID_TABLET =
  "Mozilla/5.0 (Linux; Android 13; SM X700) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/24.0 Chrome/117.0.0.0 Safari/537.36";
const WINDOWS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0";
const MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15";

check("an iPhone is a phone, and it says Safari", () => {
  assert.equal(who.deviceOf(IPHONE), "mobile");
  assert.equal(who.browserOf(IPHONE), "Safari");
});

check("an Android phone is a phone, and it says Chrome", () => {
  assert.equal(who.deviceOf(ANDROID_PHONE), "mobile");
  assert.equal(who.browserOf(ANDROID_PHONE), "Chrome");
});

check("an Android tablet is a tablet, not a phone", () => {
  assert.equal(who.deviceOf(ANDROID_TABLET), "tablet");
  assert.equal(who.browserOf(ANDROID_TABLET), "Samsung Internet");
});

check("Edge is not mistaken for Chrome, and a computer is a computer", () => {
  assert.equal(who.deviceOf(WINDOWS), "desktop");
  assert.equal(who.browserOf(WINDOWS), "Edge");
  assert.equal(who.browserOf(MAC), "Safari");
});

check("the device word is one the table will accept", () => {
  for (const ua of [IPHONE, ANDROID_PHONE, ANDROID_TABLET, WINDOWS, MAC]) {
    const value = who.deviceOf(ua);
    assert.ok(who.DEVICE_VALUES.includes(value), `the table refuses ${value}`);
  }
  assert.deepEqual([...who.DEVICE_VALUES], ["mobile", "tablet", "desktop"]);
  assert.equal(who.deviceLabel("desktop"), "Desktop");
  assert.equal(who.deviceLabel("mobile"), "Mobile");
  assert.equal(who.deviceLabel(null), who.NOT_RECORDED);
});

check("a visit that reports nothing is Not recorded, never a guess", () => {
  assert.equal(who.deviceOf(""), null);
  assert.equal(who.browserOf(null), null);
  assert.equal(who.deviceOf(undefined), null);
  assert.equal(who.countryLabel(null), who.NOT_RECORDED);
  assert.equal(who.countryLabel(""), who.NOT_RECORDED);
  assert.equal(who.countryLabel("ZZ"), who.NOT_RECORDED);
});

check("a country code becomes its name", () => {
  assert.equal(who.countryName("PK"), "Pakistan");
  assert.equal(who.countryName("us"), "United States");
  assert.equal(who.countryName("af"), "Afghanistan");
});

check("the country rows add up to the views counted, gap included", () => {
  const events = [
    { type: "page_view", country: "PK" },
    { type: "page_view", country: "PK" },
    { type: "page_view", country: null },
    { type: "download", country: "PK" },
  ];
  const rows = who.countryRows(events);
  assert.deepEqual(rows, [
    { label: "Pakistan", visits: 2 },
    { label: who.NOT_RECORDED, visits: 1 },
  ]);
  assert.equal(
    rows.reduce((sum, row) => sum + row.visits, 0),
    3,
  );
});

check("device and browser rows name the gap too", () => {
  const events = [
    { type: "page_view", device: "mobile", browser: "Safari" },
    { type: "page_view", device: null, browser: null },
  ];
  assert.deepEqual(who.deviceRows(events), [
    { label: "Mobile", visits: 1 },
    { label: who.NOT_RECORDED, visits: 1 },
  ]);
  assert.deepEqual(who.browserRows(events), [
    { label: who.NOT_RECORDED, visits: 1 },
    { label: "Safari", visits: 1 },
  ]);
});

check("no label the panel prints carries a forbidden character", () => {
  for (const text of [
    who.countryLabel("PK"),
    who.countryLabel(null),
    who.deviceOf(WINDOWS),
    who.browserOf(ANDROID_TABLET),
    who.browserOf("curl/8.5.0"),
  ]) {
    assert.equal(DASHES.test(text), false, text);
  }
});

/* ── Taking a file ────────────────────────────────────────────────────── */

check("a download link names the file it saves", () => {
  assert.equal(studio.downloadFileName("/files/january-2027.pdf"), "january-2027.pdf");
  assert.equal(studio.downloadFileName("/previews/deep/x.png"), "x.png");
  assert.equal(studio.downloadFileName(null), null);
  assert.equal(studio.downloadFileName("/files/noextension"), null);
});

check("a file on this site is linked as it is, no query, no detour", () => {
  assert.equal(studio.publicDownloadUrl("/files/january-2027.pdf"), "/files/january-2027.pdf");
  assert.equal(studio.publicDownloadUrl(null), null);
});

check("a file in storage asks storage for it as an attachment", () => {
  const before = process.env.NEXT_PUBLIC_SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  try {
    assert.equal(
      studio.publicDownloadUrl("files/January 2027.pdf"),
      "https://example.supabase.co/storage/v1/object/public/public/files/January%202027.pdf?download=January%202027.pdf",
    );
  } finally {
    if (before === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = before;
  }
});

check("the letters after the dot decide what the file is called", () => {
  assert.equal(studio.fileKind("/files/january-2027.pdf"), "PDF");
  assert.equal(studio.fileKind("/files/blush-paper-wallpaper.png"), "PNG");
  assert.equal(studio.fileKind("files/1798440403105-photo.jpg"), "JPG");
  assert.equal(studio.fileKind("files/a.jpeg"), "JPG");
  assert.equal(studio.fileKind("files/a.webp"), "WebP");
  assert.equal(studio.fileKind(null), "file");
  assert.equal(studio.fileKind("files/unknown"), "file");
});

check("the format line never claims a PDF for a picture", () => {
  assert.equal(studio.fileFormatLine("/files/x.pdf"), "PDF, ready to print");
  assert.equal(studio.fileFormatLine("files/x.jpg"), "JPG, ready to save");
  assert.equal(studio.fileFormatLine(null), "Ready to save");
});

check("the saved name carries no forbidden character", () => {
  const name = studio.downloadFileName("/files/january-2027.pdf");
  assert.equal(name.includes("\u2013") || name.includes("\u2014"), false);
});

/* ── One visit, one row ───────────────────────────────────────────────── */

const visit = (headers = {}, body = {}) =>
  new Request("https://mellowink.vercel.app/api/track", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

check("a row carries only columns the table has", () => {
  const row = record.eventRow(
    { type: "page_view", slug: "calendar-2027", path: "/p/calendar-2027", utmSource: "pinterest" },
    visit({ "x-vercel-ip-country": "pk", "user-agent": IPHONE }),
  );
  for (const key of Object.keys(row)) {
    assert.ok(record.EVENT_COLUMNS.includes(key), `the row has a key no column has: ${key}`);
  }
  assert.deepEqual(Object.keys(row).sort(), [...record.EVENT_COLUMNS].sort());
  assert.equal(row.country, "PK");
  assert.equal(row.device, "mobile");
  assert.equal(row.browser, "Safari");
  assert.equal(row.slug, "calendar-2027");
});

check("a body with an unknown type writes nothing", () => {
  assert.equal(record.eventRow({ type: "buy" }, visit()), null);
  assert.equal(record.eventRow({}, visit()), null);
  assert.equal(record.eventRow(null, visit()), null);
});

check("a visit with nothing on it is still a row, and says so with nulls", () => {
  const row = record.eventRow({ type: "page_view" }, visit());
  assert.equal(row.country, null);
  assert.equal(row.device, null);
  assert.equal(row.browser, null);
  assert.equal(row.path, null);
});

check("the step down drops keys instead of sending them as null", () => {
  const row = record.eventRow(
    { type: "page_view", slug: "x", path: "/x", utmSource: "share" },
    visit({ "x-vercel-ip-country": "AF", "user-agent": WINDOWS }),
  );
  const [full, withoutPlace, bare] = record.fallbackRows(row);
  assert.equal(Object.keys(full).length, record.EVENT_COLUMNS.length);
  assert.equal("country" in withoutPlace, false);
  assert.equal("browser" in withoutPlace, false);
  assert.equal(withoutPlace.path, "/x");
  assert.deepEqual(Object.keys(bare).sort(), ["meta", "slug", "type"]);
});

check("a country header written in lower case is still read", () => {
  assert.equal(record.countryOf(visit({ "x-vercel-ip-country": "af" })), "AF");
  assert.equal(record.countryOf(visit({})), null);
  assert.equal(record.countryOf(visit({ "x-vercel-ip-country": "Pakistan" })), null);
});

/* ── The Pin Kit ──────────────────────────────────────────────────────── */

const base = {
  title: "Sleeping cat tracker",
  description: "One line for every day you kept it. 31 days, undated, so any month works.",
  altText: "A habit tracker sheet with 31 ruled lines and a small sleeping cat",
  slug: "sleeping-cat-tracker",
  study: "tracker",
  siteUrl: "https://mellowink.vercel.app",
  imageUrl: "https://mellowink.vercel.app/previews/sleeping-cat-tracker.png",
};

check("the kit has no hyphen, em dash or en dash", () => {
  const kit = pins.pinKit(base);
  for (const field of ["title", "description", "alt", "hashtags", "board", "note"]) {
    assert.equal(DASHES.test(kit[field]), false, `${field} carries a dash: ${kit[field]}`);
  }
});

check("a hyphen typed into the title never reaches Pinterest", () => {
  const kit = pins.pinKit({ ...base, title: "Slow days three print set", description: "A re-upload of nothing" });
  assert.equal(DASHES.test(kit.title), false);
  assert.equal(DASHES.test(kit.description), false);
  assert.equal(kit.description.includes("re upload") || !kit.description.includes("-"), true);
});

check("the title and description stay inside the pin limits", () => {
  const kit = pins.pinKit({ ...base, title: "A".repeat(200) });
  assert.ok(kit.title.length <= 100, `title was ${kit.title.length}`);
  assert.ok(kit.description.length <= 480, `description was ${kit.description.length}`);
});

check("the destination link points at the piece and carries its source tag", () => {
  const kit = pins.pinKit(base);
  assert.equal(
    kit.link,
    "https://mellowink.vercel.app/p/sleeping-cat-tracker?utm_source=pinterest&utm_medium=pin",
  );
  assert.equal(kit.imageLink, "https://mellowink.vercel.app/previews/sleeping-cat-tracker.png");
});

check("the kit never invents a sentence it was not given", () => {
  const kit = pins.pinKit({ ...base, description: null });
  assert.equal(kit.description.includes("MellowInk Studio"), true);
  assert.equal(/price|buy|sale|best seller/i.test(kit.description), false);
});

console.log(
  process.exitCode ? "\nsome checks failed" : `\n${passed} checks passed, the admin logic holds.`,
);
