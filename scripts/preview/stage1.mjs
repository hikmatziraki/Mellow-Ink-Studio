/**
 * Stage 1 design previews, revision 2.
 *
 * The first pass carried a few elements that were there to fill space rather
 * than to help: a second hero link, a footer rule, a subtitle under every
 * card, a standalone licence link. Those are gone. What is left is the
 * smallest set that still explains the studio: one headline, one action, the
 * calendar, the plates, one honest line about money, one way to sign up.
 *
 * Copy follows the house rules: short sentences, ordinary punctuation, no
 * em or en dashes.
 *
 *   node scripts/preview/stage1.mjs
 */

import { mkdirSync } from "node:fs";
import { C, sheet } from "./lib.mjs";

const OUT = "docs/stage-1";
mkdirSync(OUT, { recursive: true });

const P = (name) => `public/previews/${name}.png`;

// Shop is a redirect to the free pages, so it does not sit in the menu.
const NAV = ["Freebies", "Collections", "Picks", "About", "Search"];

function wordmark(s, x, y, size = 17, catWidth = 26) {
  s.catHead(x, y - 13, catWidth);
  s.text("MellowInk Studio", {
    family: "jost",
    weight: 500,
    size,
    tracking: 0.005,
    x: x + catWidth + 12,
    y,
  });
}

function nav(s, right, base, { gap = 32, size = 11 } = {}) {
  const items = [...NAV].map((i) => i.toUpperCase());
  let x = right;
  for (const item of items.reverse()) {
    const w = s.width(item, { family: "jost", weight: 500, size, tracking: 0.14 });
    s.text(item, {
      family: "jost",
      weight: 500,
      size,
      tracking: 0.14,
      x: x - w,
      y: base,
      fill: item === "SEARCH" ? C.red : C.muted,
    });
    x -= w + gap;
  }
}

/* ---------------------------------------------------- desktop home, 1440 */

async function desktopHome() {
  const s = sheet(1440, 2110);
  wordmark(s, 88, 49);
  nav(s, 1352, 45);
  s.line(88, 92, 1352, 92);

  // hero
  s.text("A SMALL ILLUSTRATION STUDIO", {
    family: "jost",
    weight: 500,
    size: 11,
    tracking: 0.22,
    x: 88,
    y: 200,
    fill: C.muted,
  });
  s.text("Free printables,", { family: "jost", weight: 500, size: 66, tracking: -0.012, x: 86, y: 278 });
  s.text("drawn by hand.", { family: "jost", weight: 500, size: 66, tracking: -0.012, x: 86, y: 350 });
  s.text("Calendars, trackers, planners, prints and wallpapers.", { size: 19, x: 88, y: 412, fill: C.muted });
  s.text("One ink line, free to print at home.", { size: 19, x: 88, y: 444, fill: C.muted });

  s.rect(88, 500, 208, 54, { fill: C.red, rx: 3 });
  s.textCenter("Get a free page", {
    family: "jost",
    weight: 500,
    size: 13.5,
    tracking: 0.06,
    x: 192,
    y: 533,
    fill: C.paper,
  });

  // the signature calendar
  s.soft(892, 178, 392, 640);
  s.rect(880, 150, 392, 640, { fill: C.card, stroke: C.neutral, rx: 2 });
  s.text("JANUARY 2027", { family: "jost", weight: 500, size: 11.5, tracking: 0.2, x: 912, y: 196, fill: C.muted });
  s.textRight("FREE", { family: "jost", weight: 500, size: 10.5, tracking: 0.18, x: 1240, y: 196, fill: C.red });
  s.text("01", { family: "jost", weight: 500, size: 64, tracking: -0.01, x: 906, y: 276 });
  s.text("FRIDAY", { family: "jost", weight: 500, size: 10, tracking: 0.18, x: 912, y: 300, fill: C.muted });
  s.line(912, 322, 1240, 322);
  s.plate(P("january-2027"), 940, 346, 272, 385);
  s.line(912, 752, 1240, 752);
  s.text("TEAR HERE", { family: "jost", weight: 500, size: 10, tracking: 0.18, x: 912, y: 772, fill: C.muted });
  s.cat(1178, 750, 44);

  // free pages
  s.text("Free pages", { family: "jost", weight: 500, size: 26, tracking: -0.005, x: 88, y: 950 });
  s.textRight("ALL SEVEN", { family: "jost", weight: 500, size: 11, tracking: 0.16, x: 1352, y: 946, fill: C.red });

  const row = [
    { plate: "january-2027", title: "January 2027" },
    { plate: "sleeping-cat-tracker", title: "Sleeping cat tracker" },
    { plate: "slow-days-print-set", title: "Slow Days: three prints" },
  ];
  row.forEach((card, i) => {
    const x = 88 + i * 436;
    s.plate(P(card.plate), x, 996, 392, 554);
    s.text(card.title, { family: "jost", weight: 500, size: 20, x, y: 1592 });
    s.textRight("FREE", { family: "jost", weight: 500, size: 10.5, tracking: 0.18, x: x + 392, y: 1590, fill: C.red });
  });

  // one honest line about money
  s.rect(0, 1660, 1440, 160, { fill: C.cream });
  s.text("No shop, no checkout.", { family: "jost", weight: 500, size: 30, tracking: -0.005, x: 88, y: 1730 });
  s.text("Every page here is free to download and print.", { size: 15.5, x: 88, y: 1764, fill: C.ink, opacity: 0.8 });
  s.textRight("ALL SEVEN PAGES", {
    family: "jost",
    weight: 500,
    size: 11,
    tracking: 0.16,
    x: 1352,
    y: 1730,
    fill: C.red,
  });

  // signup, one line, then the footer
  s.line(88, 1890, 1352, 1890);
  s.text("One page a month.", { family: "jost", weight: 500, size: 17, x: 88, y: 1946 });
  s.text("you@email.com", { size: 13.5, x: 340, y: 1946, fill: C.muted });
  s.line(340, 1956, 660, 1956, { stroke: C.rose });
  s.rect(684, 1918, 104, 42, { fill: C.red, rx: 3 });
  s.textCenter("Join", { family: "jost", weight: 500, size: 13, tracking: 0.06, x: 736, y: 1945, fill: C.paper });
  s.text("It arrives on the first. One email, nothing else.", { size: 12.5, x: 820, y: 1944, fill: C.muted });

  s.line(88, 2004, 1352, 2004);
  s.catHead(88, 2036, 24);
  s.text("MellowInk Studio", { family: "jost", weight: 500, size: 14, x: 126, y: 2054 });
  s.textRight("FREEBIES · COLLECTIONS · PICKS · ABOUT", {
    family: "jost",
    weight: 500,
    size: 11,
    tracking: 0.14,
    x: 1352,
    y: 2050,
    fill: C.muted,
  });
  s.text("© 2027 MellowInk Studio", { size: 12, x: 88, y: 2088, fill: C.muted });
  s.textRight("Licence · Privacy · Contact · Instagram", { size: 12, x: 1352, y: 2088, fill: C.muted });

  await s.render(`${OUT}/home-desktop.png`);
}

/* ----------------------------------------------------- mobile home, 390 */

async function mobileHome() {
  const s = sheet(390, 1770);
  wordmark(s, 22, 40, 15, 24);
  s.line(346, 30, 368, 30, { stroke: C.ink, sw: 1.4 });
  s.line(346, 38, 368, 38, { stroke: C.ink, sw: 1.4 });
  s.line(22, 64, 368, 64);

  s.text("A SMALL ILLUSTRATION STUDIO", {
    family: "jost",
    weight: 500,
    size: 10,
    tracking: 0.2,
    x: 22,
    y: 116,
    fill: C.muted,
  });
  s.text("Free printables,", { family: "jost", weight: 500, size: 36, tracking: -0.012, x: 21, y: 168 });
  s.text("drawn by hand.", { family: "jost", weight: 500, size: 36, tracking: -0.012, x: 21, y: 206 });
  s.text("Calendars, trackers, planners and wallpapers.", { size: 15, x: 22, y: 244, fill: C.muted });
  s.text("All free to print at home.", { size: 15, x: 22, y: 267, fill: C.muted });

  s.rect(22, 296, 196, 50, { fill: C.red, rx: 3 });
  s.textCenter("Get a free page", {
    family: "jost",
    weight: 500,
    size: 13,
    tracking: 0.06,
    x: 120,
    y: 327,
    fill: C.paper,
  });

  // calendar card
  s.soft(30, 398, 346, 624);
  s.rect(22, 372, 346, 624, { fill: C.card, stroke: C.neutral, rx: 2 });
  s.text("JANUARY 2027", { family: "jost", weight: 500, size: 10.5, tracking: 0.18, x: 46, y: 412, fill: C.muted });
  s.textRight("FREE", { family: "jost", weight: 500, size: 10, tracking: 0.16, x: 344, y: 412, fill: C.red });
  s.text("01", { family: "jost", weight: 500, size: 56, x: 42, y: 486 });
  s.text("FRIDAY", { family: "jost", weight: 500, size: 9, tracking: 0.16, x: 46, y: 508, fill: C.muted });
  s.line(46, 528, 344, 528);
  s.plate(P("january-2027"), 62, 552, 266, 376);
  s.line(46, 946, 344, 946);
  s.text("TEAR HERE", { family: "jost", weight: 500, size: 9.5, tracking: 0.16, x: 46, y: 964, fill: C.muted });
  s.cat(296, 950, 44);

  // free pages
  s.text("Free pages", { family: "jost", weight: 500, size: 20, x: 22, y: 1070 });
  s.textRight("SEE ALL", { family: "jost", weight: 500, size: 10, tracking: 0.16, x: 368, y: 1066, fill: C.red });

  const row = [
    { plate: "january-2027", title: "January 2027" },
    { plate: "sleeping-cat-tracker", title: "Sleeping cat tracker" },
  ];
  row.forEach((card, i) => {
    const x = 22 + i * 181;
    s.plate(P(card.plate), x, 1072, 165, 233);
    s.text(card.title, { family: "jost", weight: 500, size: 13.5, x, y: 1330 });
    s.text("Free · PDF · A4", { size: 11, x, y: 1348, fill: C.muted });
  });

  // one honest line about money
  s.rect(0, 1400, 390, 116, { fill: C.cream });
  s.text("No shop, no checkout.", { family: "jost", weight: 500, size: 19, x: 22, y: 1444 });
  s.text("Every page here is free to download and print.", { size: 13, x: 22, y: 1468, fill: C.ink, opacity: 0.8 });

  // signup
  s.text("One page a month", { family: "jost", weight: 500, size: 17, x: 22, y: 1580 });
  s.text("It arrives on the first. One email, nothing else.", { size: 13, x: 22, y: 1604, fill: C.muted });
  s.text("you@email.com", { size: 13, x: 22, y: 1642, fill: C.muted });
  s.line(22, 1652, 236, 1652, { stroke: C.rose });
  s.rect(248, 1618, 120, 44, { fill: C.red, rx: 3 });
  s.textCenter("Join", { family: "jost", weight: 500, size: 13, tracking: 0.06, x: 308, y: 1646, fill: C.paper });

  s.line(22, 1700, 368, 1700);
  s.text("Licence · Privacy · Contact", { size: 11.5, x: 22, y: 1726, fill: C.muted });
  s.textRight("© 2027 MellowInk Studio", { size: 11.5, x: 368, y: 1748, fill: C.muted });

  await s.render(`${OUT}/home-mobile.png`);
}

/* -------------------------------------------------- product page, 1440 */

async function productPage() {
  const s = sheet(1440, 1840);
  wordmark(s, 88, 49);
  nav(s, 1352, 45);
  s.line(88, 92, 1352, 92);

  s.text("FREE PAGES", { family: "jost", weight: 500, size: 11, tracking: 0.2, x: 88, y: 180, fill: C.muted });

  s.soft(98, 236, 640, 900, { fill: "rgba(48,37,35,0.08)" });
  s.rect(88, 216, 640, 900, { fill: C.cream, rx: 2 });
  s.plate(P("quiet-week-planner"), 136, 281, 544, 769);

  s.text("The week", { family: "jost", weight: 500, size: 56, tracking: -0.012, x: 810, y: 320 });
  s.text("Seven lined days and a margin for notes.", { size: 17.5, x: 812, y: 380, fill: C.muted });
  s.text("No dates, so you can start on any Monday.", { size: 17.5, x: 812, y: 408, fill: C.muted });

  s.text("FREE", { family: "jost", weight: 500, size: 11, tracking: 0.18, x: 812, y: 458, fill: C.red });
  s.line(812, 470, 872, 470, { stroke: C.rose, sw: 1.5 });

  s.rect(812, 504, 268, 56, { fill: C.red, rx: 3 });
  s.textCenter("Download PDF", {
    family: "jost",
    weight: 500,
    size: 14,
    tracking: 0.06,
    x: 946,
    y: 539,
    fill: C.paper,
  });

  // three facts, no more
  const rows = [
    ["Format", "PDF, two pages"],
    ["Sizes", "A4 and US Letter"],
    ["Licence", "Personal use, free"],
  ];
  rows.forEach(([label, value], i) => {
    const y = 660 + i * 62;
    s.line(812, y - 34, 1352, y - 34);
    s.text(label.toUpperCase(), { family: "jost", weight: 500, size: 10.5, tracking: 0.16, x: 812, y, fill: C.muted });
    s.text(value, { size: 15.5, x: 1010, y });
  });
  s.line(812, 660 + 3 * 62 - 34, 1352, 660 + 3 * 62 - 34);
  s.text("Print at 100%, at home or at a shop.", { size: 13.5, x: 812, y: 890, fill: C.muted });

  s.line(88, 1180, 1352, 1180);
  s.text("More free pages", { family: "jost", weight: 500, size: 26, tracking: -0.005, x: 88, y: 1234 });

  const row = [
    { plate: "january-2027", title: "January 2027" },
    { plate: "sleeping-cat-tracker", title: "Sleeping cat tracker" },
    { plate: "slow-days-print-set", title: "Slow Days: three prints" },
  ];
  row.forEach((card, i) => {
    const x = 88 + i * 344;
    s.plate(P(card.plate), x, 1276, 300, 424);
    s.text(card.title, { family: "jost", weight: 500, size: 18, x, y: 1736 });
  });

  s.line(88, 1790, 1352, 1790);
  s.text("© 2027 MellowInk Studio", { size: 12, x: 88, y: 1814, fill: C.muted });
  s.textRight("Licence · Privacy · Contact · Instagram", { size: 12, x: 1352, y: 1814, fill: C.muted });

  await s.render(`${OUT}/product-page.png`);
}

await desktopHome();
await mobileHome();
await productPage();
console.log("previews written to", OUT);
