/**
 * Stage 1 previews, third brief.
 *
 * Three pages the brief asks for (home, a collection, a product) plus the
 * mobile home, drawn from the tokens in docs/stage-1/v3.md. Plates are the
 * real PNGs the site serves, so the previews never show invented artwork.
 *
 * Copy here is real copy, so it obeys the punctuation rule: no hyphens, no
 * em dashes, no en dashes. Numbers are written as numbers.
 *
 *   node scripts/preview/stage1-v3.mjs
 */

import { mkdirSync } from "node:fs";
import { C, sheet } from "./lib.mjs";

const OUT = "docs/stage-1/v3";
mkdirSync(OUT, { recursive: true });

const P = (name) => `public/previews/${name}.png`;

const M = 120; // container margin on a 1440 sheet, so content is 1200 wide
const R = 1320;

const NAV = ["Freebies", "Collections", "Picks", "About"];

const T = {
  display: 56,
  h1: 40,
  h2: 30,
  h3: 20,
  body: 18,
  meta: 14,
  label: 12.5,
};

function label(s, str, o) {
  s.text(str, { family: "jost", weight: 500, size: T.label, tracking: 0.14, ...o });
}

function wordmark(s, x, y, size = 17, catWidth = 26) {
  s.catHead(x, y - 13, catWidth);
  s.text("MellowInk Studio", { family: "jost", weight: 500, size, x: x + catWidth + 12, y });
}

function header(s, { margin = M, right = R, base = 52, navGap = 34 } = {}) {
  wordmark(s, margin, base);
  let x = right;
  for (const item of [...NAV, "Search"].reverse()) {
    const str = item.toUpperCase();
    const w = s.width(str, { family: "jost", weight: 500, size: T.label, tracking: 0.14 });
    s.text(str, {
      family: "jost",
      weight: 500,
      size: T.label,
      tracking: 0.14,
      x: x - w,
      y: base - 4,
      fill: item === "Search" ? C.red : C.muted,
    });
    x -= w + navGap;
  }
  s.line(margin, 96, right, 96);
  return 96;
}

function footer(s, y, { margin = M, right = R } = {}) {
  s.line(margin, y, right, y);
  s.catHead(margin, y + 30, 24);
  s.text("MellowInk Studio", { family: "jost", weight: 500, size: 15, x: margin + 34, y: y + 48 });
  s.textRight("FREEBIES · COLLECTIONS · PICKS · ABOUT", {
    family: "jost",
    weight: 500,
    size: T.label,
    tracking: 0.14,
    x: right,
    y: y + 44,
    fill: C.muted,
  });
  s.text("© 2026 MellowInk Studio", { size: 13, x: margin, y: y + 84, fill: C.muted });
  s.textRight("Licence · Privacy · Contact · Instagram", {
    size: 13,
    x: right,
    y: y + 84,
    fill: C.muted,
  });
}

/** A plate with its title and a Free tag, the shape used in every grid. */
function plateCard(s, { x, y, w, plate, title, tag = "FREE", meta = null }) {
  const h = Math.round(w * 1.414);
  s.plate(P(plate), x, y, w, h);
  s.text(title, { family: "jost", weight: 500, size: T.h3, x, y: y + h + 34 });
  s.textRight(tag, { family: "jost", weight: 500, size: 11.5, tracking: 0.16, x: x + w, y: y + h + 32, fill: C.red });
  if (meta) s.text(meta, { size: T.meta, x, y: y + h + 60, fill: C.muted });
  return h;
}

/* ------------------------------------------------------- desktop home */

async function home() {
  const s = sheet(1440, 2860);
  header(s);

  // hero
  label(s, "A SMALL ILLUSTRATION STUDIO", { x: M, y: 210, fill: C.muted });
  s.text("Little things made", { family: "jost", weight: 500, size: T.display, tracking: -0.012, x: M - 2, y: 292 });
  s.text("with care.", { family: "jost", weight: 500, size: T.display, tracking: -0.012, x: M - 2, y: 360 });
  s.text("Minimal illustrations and thoughtful digital", { size: T.body, x: M, y: 424, fill: C.muted });
  s.text("downloads for everyday inspiration.", { size: T.body, x: M, y: 456, fill: C.muted });

  s.rect(M, 506, 252, 56, { fill: C.red, rx: 3 });
  s.textCenter("Explore free downloads", {
    family: "jost",
    weight: 500,
    size: 14,
    tracking: 0.02,
    x: M + 126,
    y: 541,
    fill: C.paper,
  });

  // the signature calendar
  s.soft(902, 186, 440, 720);
  s.rect(890, 158, 440, 720, { fill: C.card, stroke: C.neutral, rx: 2 });
  s.text("JANUARY 2027", { family: "jost", weight: 500, size: 13, tracking: 0.18, x: 926, y: 210, fill: C.muted });
  s.textRight("FREE", { family: "jost", weight: 500, size: 12, tracking: 0.16, x: 1294, y: 210, fill: C.red });
  s.text("01", { family: "jost", weight: 500, size: 72, x: 920, y: 300 });
  s.text("FRIDAY", { family: "jost", weight: 500, size: 11, tracking: 0.16, x: 926, y: 328, fill: C.muted });
  s.line(926, 352, 1294, 352);
  s.plate(P("january-2027"), 946, 378, 328, 464);
  s.line(926, 806, 1294, 806);
  s.text("TEAR HERE", { family: "jost", weight: 500, size: 11, tracking: 0.16, x: 926, y: 830, fill: C.muted });
  s.cat(1216, 806, 52);

  // collections: the two sets, shown with two plates each
  s.text("Collections", { family: "jost", weight: 500, size: T.h2, tracking: -0.008, x: M, y: 1040 });
  s.textRight("BOTH SETS", { family: "jost", weight: 500, size: 12, tracking: 0.16, x: R, y: 1036, fill: C.red });

  const sets = [
    { x: M, title: "Paper", desc: "Pages you print: a calendar, a tracker, a planner, prints and stickers.", plates: ["january-2027", "sleeping-cat-tracker"], count: "5 pages" },
    { x: 752, title: "Screens", desc: "Two wallpapers, one for a phone and one for a desk.", plates: ["blush-paper-wallpaper", "ink-line-desktop"], count: "2 pages" },
  ];
  for (const set of sets) {
    s.rect(set.x, 1062, 588, 522, { fill: C.cream, rx: 2 });
    set.plates.forEach((plate, i) => {
      s.plate(P(plate), set.x + 28 + i * 276, 1092, 256, 362);
    });
    s.text(set.title, { family: "jost", weight: 500, size: T.h3, x: set.x + 28, y: 1500 });
    s.textRight(set.count.toUpperCase(), {
      family: "jost",
      weight: 500,
      size: 11,
      tracking: 0.16,
      x: set.x + 560,
      y: 1498,
      fill: C.muted,
    });
    s.text(set.desc, { size: T.meta, x: set.x + 28, y: 1528, fill: C.muted });
  }

  // free pages
  s.text("Free pages", { family: "jost", weight: 500, size: T.h2, tracking: -0.008, x: M, y: 1690 });
  s.textRight("ALL SEVEN", { family: "jost", weight: 500, size: 12, tracking: 0.16, x: R, y: 1686, fill: C.red });

  const row = [
    { plate: "january-2027", title: "January 2027" },
    { plate: "sleeping-cat-tracker", title: "Sleeping cat tracker" },
    { plate: "slow-days-print-set", title: "Slow Days: three prints" },
  ];
  row.forEach((card, i) => {
    plateCard(s, { x: M + i * 408, y: 1738, w: 384, plate: card.plate, title: card.title });
  });

  // the studio, and one line to join
  s.rect(0, 2400, 1440, 190, { fill: C.cream });
  s.text("One person, one ink line.", { family: "jost", weight: 500, size: T.h2, tracking: -0.008, x: M, y: 2468 });
  s.text("Drawn slowly, given away free, printed at home.", { size: T.meta, x: M, y: 2500, fill: C.ink, opacity: 0.8 });

  s.text("One page a month.", { family: "jost", weight: 500, size: 16, x: 760, y: 2468 });
  s.text("you@email.com", { size: 14, x: 760, y: 2506, fill: C.muted });
  s.line(760, 2516, 1060, 2516, { stroke: C.rose });
  s.rect(1080, 2478, 104, 46, { fill: C.red, rx: 3 });
  s.textCenter("Join", { family: "jost", weight: 500, size: 13, x: 1132, y: 2507, fill: C.paper });
  s.text("It arrives on the first. Nothing else.", { size: 12, x: 760, y: 2546, fill: C.ink, opacity: 0.7 });

  footer(s, 2700);
  await s.render(`${OUT}/home-desktop.png`);
}

/* ------------------------------------------------------- mobile home */

async function homeMobile() {
  const s = sheet(390, 2320);
  wordmark(s, 22, 42, 15, 24);
  s.line(346, 32, 368, 32, { stroke: C.ink, sw: 1.4 });
  s.line(346, 40, 368, 40, { stroke: C.ink, sw: 1.4 });
  s.line(22, 66, 368, 66);

  label(s, "A SMALL ILLUSTRATION STUDIO", { x: 22, y: 118, fill: C.muted, size: 10.5 });
  s.text("Little things made", { family: "jost", weight: 500, size: 34, tracking: -0.012, x: 21, y: 172 });
  s.text("with care.", { family: "jost", weight: 500, size: 34, tracking: -0.012, x: 21, y: 212 });
  s.text("Minimal illustrations and thoughtful", { size: 16, x: 22, y: 252, fill: C.muted });
  s.text("downloads for everyday inspiration.", { size: 16, x: 22, y: 278, fill: C.muted });

  s.rect(22, 306, 240, 54, { fill: C.red, rx: 3 });
  s.textCenter("Explore free downloads", {
    family: "jost",
    weight: 500,
    size: 13,
    x: 142,
    y: 340,
    fill: C.paper,
  });

  // calendar card
  s.soft(30, 410, 346, 630);
  s.rect(22, 384, 346, 630, { fill: C.card, stroke: C.neutral, rx: 2 });
  s.text("JANUARY 2027", { family: "jost", weight: 500, size: 11, tracking: 0.16, x: 46, y: 424, fill: C.muted });
  s.textRight("FREE", { family: "jost", weight: 500, size: 10.5, tracking: 0.14, x: 344, y: 424, fill: C.red });
  s.text("01", { family: "jost", weight: 500, size: 56, x: 42, y: 496 });
  s.text("FRIDAY", { family: "jost", weight: 500, size: 9.5, tracking: 0.14, x: 46, y: 518, fill: C.muted });
  s.line(46, 538, 344, 538);
  s.plate(P("january-2027"), 62, 560, 266, 376);
  s.line(46, 954, 344, 954);
  s.text("TEAR HERE", { family: "jost", weight: 500, size: 9.5, tracking: 0.14, x: 46, y: 976, fill: C.muted });
  s.cat(296, 954, 44);

  // collections
  s.text("Collections", { family: "jost", weight: 500, size: 22, x: 22, y: 1080 });
  s.textRight("BOTH", { family: "jost", weight: 500, size: 10, tracking: 0.16, x: 368, y: 1076, fill: C.red });
  [
    { x: 22, plate: "january-2027", title: "Paper", meta: "5 pages" },
    { x: 203, plate: "blush-paper-wallpaper", title: "Screens", meta: "2 pages" },
  ].forEach((set) => {
    s.plate(P(set.plate), set.x, 1102, 165, 233);
    s.text(set.title, { family: "jost", weight: 500, size: 14, x: set.x, y: 1360 });
    s.text(set.meta, { size: 11.5, x: set.x, y: 1378, fill: C.muted });
  });

  // free pages
  s.text("Free pages", { family: "jost", weight: 500, size: 22, x: 22, y: 1436 });
  s.textRight("ALL SEVEN", { family: "jost", weight: 500, size: 10, tracking: 0.16, x: 368, y: 1432, fill: C.red });
  [
    { x: 22, plate: "january-2027", title: "January 2027", meta: "Free · PDF · A4" },
    { x: 203, plate: "sleeping-cat-tracker", title: "Cat tracker", meta: "Free · PDF · A4" },
  ].forEach((card) => {
    s.plate(P(card.plate), card.x, 1458, 165, 233);
    s.text(card.title, { family: "jost", weight: 500, size: 14, x: card.x, y: 1716 });
    s.text(card.meta, { size: 11.5, x: card.x, y: 1734, fill: C.muted });
  });

  // studio and signup
  s.rect(0, 1790, 390, 150, { fill: C.cream });
  s.text("One person, one ink line.", { family: "jost", weight: 500, size: 20, x: 22, y: 1838 });
  s.text("Drawn slowly, given away free, printed at home.", { size: 12.5, x: 22, y: 1864, fill: C.ink, opacity: 0.8 });

  s.text("One page a month", { family: "jost", weight: 500, size: 17, x: 22, y: 1990 });
  s.text("It arrives on the first. Nothing else.", { size: 13, x: 22, y: 2014, fill: C.muted });
  s.text("you@email.com", { size: 14, x: 22, y: 2054, fill: C.muted });
  s.line(22, 2064, 236, 2064, { stroke: C.rose });
  s.rect(248, 2030, 120, 46, { fill: C.red, rx: 3 });
  s.textCenter("Join", { family: "jost", weight: 500, size: 13, x: 308, y: 2059, fill: C.paper });

  s.line(22, 2120, 368, 2120);
  s.text("FREEBIES · COLLECTIONS · PICKS · ABOUT", {
    family: "jost",
    weight: 500,
    size: 10,
    tracking: 0.14,
    x: 22,
    y: 2148,
    fill: C.muted,
  });
  s.text("Licence · Privacy · Contact", { size: 11.5, x: 22, y: 2196, fill: C.muted });
  s.textRight("© 2026 MellowInk Studio", { size: 11.5, x: 368, y: 2218, fill: C.muted });

  await s.render(`${OUT}/home-mobile.png`);
}

/* ------------------------------------------------------- collection */

async function collection() {
  const s = sheet(1440, 1810);
  header(s);

  label(s, "COLLECTIONS", { x: M, y: 190, fill: C.muted });
  s.text("Paper", { family: "jost", weight: 500, size: T.h1, tracking: -0.012, x: M - 1, y: 254 });
  s.text("Five pages to print: a calendar, a tracker, a weekly planner,", { size: T.body, x: M, y: 310, fill: C.muted });
  s.text("three prints and a sheet of stickers.", { size: T.body, x: M, y: 342, fill: C.muted });
  s.textRight("5 PAGES", { family: "jost", weight: 500, size: 12, tracking: 0.16, x: R, y: 306, fill: C.muted });

  const items = [
    { plate: "january-2027", title: "January 2027" },
    { plate: "sleeping-cat-tracker", title: "Sleeping cat tracker" },
    { plate: "quiet-week-planner", title: "The week" },
    { plate: "slow-days-print-set", title: "Slow Days: three prints" },
    { plate: "cat-sticker-sheet", title: "Sleeping cat stickers" },
  ];
  items.forEach((item, i) => {
    const x = M + (i % 3) * 408;
    const y = 430 + Math.floor(i / 3) * 620;
    plateCard(s, { x, y, w: 384, plate: item.plate, title: item.title });
  });

  footer(s, 1700);
  await s.render(`${OUT}/collection-page.png`);
}

/* ---------------------------------------------------------- product */

async function product() {
  const s = sheet(1440, 1900);
  header(s);

  s.text("PAPER / FREE PAGE", { family: "jost", weight: 500, size: 12, tracking: 0.16, x: M, y: 186, fill: C.muted });

  s.soft(130, 236, 600, 830, { fill: "rgba(48,37,35,0.07)" });
  s.rect(M, 216, 600, 830, { fill: C.cream, rx: 2 });
  s.plate(P("quiet-week-planner"), 168, 272, 504, 713);

  s.text("Printable planner", { family: "jost", weight: 500, size: 12, tracking: 0.16, x: 790, y: 300, fill: C.muted });
  s.text("The week", { family: "jost", weight: 500, size: T.h1, tracking: -0.012, x: 788, y: 360 });
  s.text("Seven lined days and a margin for notes.", { size: T.body, x: 790, y: 414, fill: C.muted });
  s.text("No dates, so you can start on any Monday.", { size: T.body, x: 790, y: 446, fill: C.muted });

  s.text("FREE", { family: "jost", weight: 500, size: 12, tracking: 0.18, x: 790, y: 498, fill: C.red });
  s.line(790, 510, 850, 510, { stroke: C.rose, sw: 1.5 });

  s.rect(790, 544, 268, 56, { fill: C.red, rx: 3 });
  s.textCenter("Download PDF", { family: "jost", weight: 500, size: 14, x: 924, y: 579, fill: C.paper });

  [
    ["Format", "PDF, ready to print"],
    ["Sizes", "A4 and US Letter"],
    ["Licence", "Personal use, free"],
  ].forEach(([k, v], i) => {
    const y = 690 + i * 64;
    s.line(790, y - 36, R, y - 36);
    s.text(k.toUpperCase(), { family: "jost", weight: 500, size: 11.5, tracking: 0.16, x: 790, y, fill: C.muted });
    s.text(v, { size: 15.5, x: 1000, y });
  });
  s.line(790, 690 + 3 * 64 - 36, R, 690 + 3 * 64 - 36);
  s.text("Print at 100%, at home or at a print shop.", { size: T.meta, x: 790, y: 924, fill: C.muted });

  s.line(M, 1140, R, 1140);
  s.text("More in Paper", { family: "jost", weight: 500, size: T.h2, tracking: -0.008, x: M, y: 1200 });

  [
    { plate: "january-2027", title: "January 2027" },
    { plate: "sleeping-cat-tracker", title: "Sleeping cat tracker" },
    { plate: "slow-days-print-set", title: "Slow Days: three prints" },
  ].forEach((item, i) => {
    plateCard(s, { x: M + i * 408, y: 1246, w: 384, plate: item.plate, title: item.title });
  });

  await s.render(`${OUT}/product-page.png`);
}

await home();
await homeMobile();
await collection();
await product();
console.log("v3 previews written to", OUT);
