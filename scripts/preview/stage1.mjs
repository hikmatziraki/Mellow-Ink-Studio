/**
 * Stage 1 design previews.
 *
 * Three sheets, drawn from the same tokens the real site will use: the
 * desktop home, the mobile home, and a free printable page. Copy in these
 * previews is real website copy, so it follows the house rules: short
 * sentences, ordinary punctuation, no em or en dashes.
 *
 *   node scripts/preview/stage1.mjs
 */

import { mkdirSync } from "node:fs";
import { C, measure, sheet } from "./lib.mjs";

const OUT = "docs/stage-1";
mkdirSync(OUT, { recursive: true });

const P = (name) => `public/previews/${name}.png`;

const NAV = ["Home", "Freebies", "Collections", "Shop", "Picks", "Search"];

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

function header(s, { margin, right, base = 49, size = 17, catWidth = 26, gap = 30, navSize = 11 } = {}) {
  wordmark(s, margin, base, size, catWidth);
  let x = right;
  for (const item of [...NAV].reverse()) {
    const w = measure(item.toUpperCase(), { family: "jost", weight: 500, size: navSize, tracking: 0.14 });
    s.text(item.toUpperCase(), {
      family: "jost",
      weight: 500,
      size: navSize,
      tracking: 0.14,
      x: x - w,
      y: base - 4,
      fill: item === "Search" ? C.red : C.muted,
    });
    x -= w + gap;
  }
}

/* ---------------------------------------------------- desktop home, 1440 */

async function desktopHome() {
  const s = sheet(1440, 2130);
  header(s, { margin: 88, right: 1352 });
  s.line(88, 92, 1352, 92);

  // hero
  s.text("A SMALL ILLUSTRATION STUDIO", {
    family: "jost",
    weight: 500,
    size: 11,
    tracking: 0.22,
    x: 88,
    y: 196,
    fill: C.muted,
  });
  s.text("Free printables,", { family: "jost", weight: 500, size: 66, tracking: -0.012, x: 86, y: 272 });
  s.text("drawn by hand.", { family: "jost", weight: 500, size: 66, tracking: -0.012, x: 86, y: 344 });
  s.text("Calendars, trackers, planners, prints and wallpapers.", { size: 19, x: 88, y: 404, fill: C.muted });
  s.text("One ink line, free to print at home.", { size: 19, x: 88, y: 436, fill: C.muted });

  s.rect(88, 488, 208, 54, { fill: C.red, rx: 3 });
  s.textCenter("Get a free page", {
    family: "jost",
    weight: 500,
    size: 13.5,
    tracking: 0.06,
    x: 192,
    y: 521,
    fill: C.paper,
  });
  const about = measure("About the studio", { family: "jost", weight: 500, size: 13, tracking: 0.05 });
  s.text("About the studio", {
    family: "jost",
    weight: 500,
    size: 13,
    tracking: 0.05,
    x: 324,
    y: 521,
    fill: C.muted,
  });
  s.line(324, 529, 324 + about, 529, { stroke: C.rose });

  s.text("Drawn by one pair of hands, a little at a time.", { size: 13.5, x: 88, y: 616, fill: C.muted });

  // the signature calendar
  s.soft(892, 148, 392, 724);
  s.rect(880, 120, 392, 724, { fill: C.card, stroke: C.neutral, rx: 2 });
  s.text("JANUARY 2027", { family: "jost", weight: 500, size: 11.5, tracking: 0.2, x: 912, y: 168, fill: C.muted });
  s.textRight("FREE", { family: "jost", weight: 500, size: 10.5, tracking: 0.18, x: 1240, y: 168, fill: C.red });
  s.text("01", { family: "jost", weight: 500, size: 76, tracking: -0.01, x: 906, y: 268 });
  s.text("Friday", { size: 16, x: 910, y: 300, fill: C.muted });
  s.line(912, 320, 1240, 320);
  s.plate(P("january-2027"), 926, 344, 300, 424);
  s.line(912, 796, 1240, 796);
  s.text("TEAR HERE", { family: "jost", weight: 500, size: 10, tracking: 0.18, x: 912, y: 816, fill: C.muted });
  s.cat(1160, 794, 48, { sw: 6 });

  // free pages
  s.text("Free pages", { family: "jost", weight: 500, size: 26, tracking: -0.005, x: 88, y: 992 });
  s.textRight("SEE ALL SEVEN", {
    family: "jost",
    weight: 500,
    size: 11,
    tracking: 0.16,
    x: 1352,
    y: 988,
    fill: C.red,
  });

  const row = [
    { plate: "january-2027", title: "January 2027", meta: "PDF · A4 and US Letter" },
    { plate: "sleeping-cat-tracker", title: "Sleeping cat tracker", meta: "PDF · any month" },
    { plate: "slow-days-print-set", title: "Slow Days: three prints", meta: "PDF · three pages" },
  ];
  row.forEach((card, i) => {
    const x = 88 + i * 436;
    s.plate(P(card.plate), x, 1040, 392, 554);
    s.text(card.title, { family: "jost", weight: 500, size: 20, x, y: 1632 });
    s.textRight("FREE", { family: "jost", weight: 500, size: 10.5, tracking: 0.18, x: x + 392, y: 1630, fill: C.red });
    s.text(card.meta, { size: 13.5, x, y: 1658, fill: C.muted });
  });

  // statement
  s.rect(0, 1740, 1440, 200, { fill: C.cream });
  s.text("No shop, no checkout.", { family: "jost", weight: 500, size: 30, tracking: -0.005, x: 88, y: 1812 });
  s.text("Every page here is free to download and print.", { size: 15.5, x: 88, y: 1846, fill: C.muted });
  s.text("If that ever changes, this line goes first.", { size: 15.5, x: 88, y: 1868, fill: C.muted });
  s.textRight("ALL SEVEN PAGES", {
    family: "jost",
    weight: 500,
    size: 11,
    tracking: 0.16,
    x: 1352,
    y: 1812,
    fill: C.red,
  });

  // footer
  s.line(88, 2000, 1352, 2000);
  s.catHead(88, 2036, 24);
  s.text("MellowInk Studio", { family: "jost", weight: 500, size: 14, x: 128, y: 2050 });
  s.textRight("FREEBIES · COLLECTIONS · SHOP · PICKS", {
    family: "jost",
    weight: 500,
    size: 11,
    tracking: 0.14,
    x: 1352,
    y: 2046,
    fill: C.muted,
  });
  s.text("© 2027 MellowInk Studio", { size: 12, x: 88, y: 2086, fill: C.muted });
  s.textRight("Licence · Privacy · Contact · Instagram", { size: 12, x: 1352, y: 2086, fill: C.muted });

  await s.render(`${OUT}/home-desktop.png`);
}

/* ----------------------------------------------------- mobile home, 390 */

async function mobileHome() {
  const s = sheet(390, 1600);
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
    y: 112,
    fill: C.muted,
  });
  s.text("Free printables,", { family: "jost", weight: 500, size: 36, tracking: -0.012, x: 21, y: 164 });
  s.text("drawn by hand.", { family: "jost", weight: 500, size: 36, tracking: -0.012, x: 21, y: 202 });
  s.text("Calendars, trackers, planners and wallpapers.", { size: 15, x: 22, y: 240, fill: C.muted });
  s.text("All free to print at home.", { size: 15, x: 22, y: 263, fill: C.muted });

  s.rect(22, 290, 196, 50, { fill: C.red, rx: 3 });
  s.textCenter("Get a free page", {
    family: "jost",
    weight: 500,
    size: 13,
    tracking: 0.06,
    x: 120,
    y: 321,
    fill: C.paper,
  });

  s.soft(30, 388, 346, 650);
  s.rect(22, 366, 346, 650, { fill: C.card, stroke: C.neutral, rx: 2 });
  s.text("JANUARY 2027", { family: "jost", weight: 500, size: 10.5, tracking: 0.18, x: 46, y: 406, fill: C.muted });
  s.textRight("FREE", { family: "jost", weight: 500, size: 10, tracking: 0.16, x: 344, y: 406, fill: C.red });
  s.text("01", { family: "jost", weight: 500, size: 60, x: 42, y: 484 });
  s.text("Friday", { size: 14, x: 45, y: 508, fill: C.muted });
  s.line(46, 526, 344, 526);
  s.plate(P("january-2027"), 52, 548, 286, 404);
  s.line(46, 972, 344, 972);
  s.text("TEAR HERE", { family: "jost", weight: 500, size: 9.5, tracking: 0.16, x: 46, y: 994, fill: C.muted });
  s.cat(296, 964, 46);

  s.text("Free pages", { family: "jost", weight: 500, size: 20, x: 22, y: 1084 });
  s.textRight("SEE ALL", { family: "jost", weight: 500, size: 10, tracking: 0.16, x: 368, y: 1080, fill: C.red });

  const row = [
    { plate: "january-2027", title: "January 2027" },
    { plate: "sleeping-cat-tracker", title: "Sleeping cat tracker" },
  ];
  row.forEach((card, i) => {
    const x = 22 + i * 181;
    s.plate(P(card.plate), x, 1104, 165, 233);
    s.text(card.title, { family: "jost", weight: 500, size: 13.5, x, y: 1360 });
    s.text("Free · PDF · A4", { size: 11, x, y: 1378, fill: C.muted });
  });

  s.rect(0, 1420, 390, 140, { fill: C.cream });
  s.text("One page a month", { family: "jost", weight: 500, size: 20, x: 22, y: 1466 });
  s.text("It arrives on the first. One email, nothing else.", { size: 13, x: 22, y: 1492, fill: C.muted });
  s.text("you@email.com", { size: 13, x: 22, y: 1524, fill: C.muted });
  s.line(22, 1532, 236, 1532, { stroke: C.rose });
  s.rect(248, 1500, 120, 44, { fill: C.red, rx: 3 });
  s.textCenter("Join", { family: "jost", weight: 500, size: 13, tracking: 0.06, x: 308, y: 1528, fill: C.paper });

  s.line(22, 1572, 368, 1572, { stroke: C.neutral });
  s.text("Licence · Privacy · Contact", { size: 11.5, x: 22, y: 1596, fill: C.muted });

  await s.render(`${OUT}/home-mobile.png`);
}

/* -------------------------------------------------- product page, 1440 */

async function productPage() {
  const s = sheet(1440, 1840);
  header(s, { margin: 88, right: 1352 });
  s.line(88, 92, 1352, 92);

  s.text("FREE PAGES", {
    family: "jost",
    weight: 500,
    size: 11,
    tracking: 0.2,
    x: 88,
    y: 180,
    fill: C.muted,
  });

  s.soft(98, 236, 640, 900, { fill: "rgba(48,37,35,0.08)" });
  s.rect(88, 216, 640, 900, { fill: C.cream, rx: 2 });
  s.plate(P("quiet-week-planner"), 136, 281, 544, 769);

  s.text("The week", { family: "jost", weight: 500, size: 56, tracking: -0.012, x: 810, y: 314 });
  s.text("Seven lined days and a margin for notes.", { size: 17.5, x: 812, y: 366, fill: C.muted });
  s.text("No dates, so you can start on any Monday.", { size: 17.5, x: 812, y: 394, fill: C.muted });

  s.text("FREE", { family: "jost", weight: 500, size: 11, tracking: 0.18, x: 812, y: 444, fill: C.red });
  s.line(812, 456, 872, 456, { stroke: C.rose, sw: 1.5 });

  s.rect(812, 488, 268, 56, { fill: C.red, rx: 3 });
  s.textCenter("Download PDF", {
    family: "jost",
    weight: 500,
    size: 14,
    tracking: 0.06,
    x: 946,
    y: 523,
    fill: C.paper,
  });
  const licence = measure("Read the licence", { size: 13 });
  s.text("Read the licence", { size: 13, x: 812, y: 584, fill: C.muted });
  s.line(812, 590, 812 + licence, 590, { stroke: C.rose });

  const rows = [
    ["Format", "PDF, two pages"],
    ["Sizes", "A4 and US Letter"],
    ["Licence", "Personal use, free"],
    ["Signup", "None needed"],
  ];
  rows.forEach(([label, value], i) => {
    const y = 660 + i * 62;
    s.line(812, y - 34, 1352, y - 34);
    s.text(label.toUpperCase(), { family: "jost", weight: 500, size: 10.5, tracking: 0.16, x: 812, y, fill: C.muted });
    s.text(value, { size: 15.5, x: 1010, y });
  });
  s.line(812, 660 + 4 * 62 - 34, 1352, 660 + 4 * 62 - 34);
  s.text("Print at 100%, at home or at a shop.", { size: 13.5, x: 812, y: 962, fill: C.muted });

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
    s.textRight("FREE", { family: "jost", weight: 500, size: 9.5, tracking: 0.16, x: x + 300, y: 1734, fill: C.red });
    s.text("PDF", { size: 12.5, x, y: 1758, fill: C.muted });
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
