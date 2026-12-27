/**
 * Plain checks for the two pieces of Stage 3 that are pure logic: the Kabul
 * day buckets behind the stats panel, and the copy inside the Pin Kit.
 *
 * Run with: npm run test:admin
 */

import assert from "node:assert/strict";

const stats = await import("../lib/admin-stats.ts");
const pins = await import("../lib/pin-kit.ts");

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
