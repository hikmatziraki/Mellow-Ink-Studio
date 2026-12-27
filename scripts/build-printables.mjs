#!/usr/bin/env node
/**
 * The printables.
 *
 * Every free page in the studio is drawn here, once, as plain geometry in
 * millimetres: the same list of primitives is handed to PDFKit for the
 * print file and to sharp (through an SVG) for the preview the site shows.
 * One drawing, two outputs, so a preview can never drift from the sheet
 * somebody prints.
 *
 *   node scripts/build-printables.mjs
 *
 * Needs `pdfkit` and `sharp` (dev dependencies), the outlined glyphs in
 * scripts/font-atlas.json, and Jost TTFs in $PRINT_FONT_DIR for the PDFs:
 *
 *   python3 -c "from fontTools.ttLib import TTFont; f=TTFont('node_modules/@fontsource/jost/files/jost-latin-500-normal.woff2'); f.flavor=None; f.save('/tmp/brand-fonts/jost-500.ttf')"
 */
import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_FILES = path.join(ROOT, "public/files");
const OUT_PREVIEWS = path.join(ROOT, "public/previews");
const FONT_DIR = process.env.PRINT_FONT_DIR || "/tmp/brand-fonts";
const ATLAS = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/font-atlas.json"), "utf8"));

const INK = "#151318";
const RED = "#9E0B0F";
const PAPER = "#FFF9F5";
const CREAM = "#FBF1E8";
const BLUSH = "#F8D8CF";
const MM = 2.834645669;

/* ── primitives ──────────────────────────────────────────────────────── */

const K = {
  path: (d, o = {}) => ({ k: "path", d, ...o }),
  line: (x1, y1, x2, y2, o = {}) => ({ k: "line", x1, y1, x2, y2, ...o }),
  rect: (x, y, w, h, o = {}) => ({ k: "rect", x, y, w, h, ...o }),
  circle: (cx, cy, r, o = {}) => ({ k: "circle", cx, cy, r, ...o }),
  text: (x, y, s, o = {}) => ({ k: "text", x, y, s, ...o }),
  group: (tf, items) => ({ k: "group", tf, items }),
};

/** The studio mark, drawn from its own path data (public/brand/logo-mark.svg). */
const MARK = [
  "M86 45C82 32 68 24 52 25 36 26 24 34 20 46",
  "M20 46c-10 2-14 12-6 16 6 3 12 0 13-4",
  "M88 55C84 49 86 40 90 36L92 21l9 10c3-2 6-2 9 1l5-12 3 18c1 12-7 22-18 22-6 0-10-2-12-5z",
  "M94 45c2.2 2.2 4.6 2.2 6.8 0",
  "M102 51l2.2 1.8-2.2 1.6",
];

/**
 * The studio mark. `x, y` is the top-left of the drawing itself, `w` its width
 * in millimetres; nothing is ever placed by the raw 124 x 80 box again.
 */
function mark(x, y, w, o = {}) {
  const head = o.only === "head";
  const parts = head ? [2, 3, 4] : [0, 1, 2, 3, 4];
  const box = head
    ? { x0: 84, y0: 21, x1: 119, y1: 65 }
    : { x0: 10, y0: o.zs ? 3.5 : 21, x1: 113, y1: 65 };
  const bw = box.x1 - box.x0;
  const s = (w / bw) * (o.stroke === undefined ? 1 : 1);
  const color = o.color || INK;
  const weight = o.weight || 1;
  const opacity = o.opacity ?? 1;

  const items = parts.map((i) =>
    K.path(MARK[i], {
      w: (i === 3 ? 4.3 * 0.84 : i === 4 ? 4.3 * 0.7 : 4.3) * (o.stroke || 1) * weight,
      c: color,
      opacity,
    }),
  );
  if (!head && o.zs) {
    items.push(
      K.path("M44 15h4.6l-4.6 4.6h4.6", { w: 2 * (o.stroke || 1) * weight, c: color, opacity }),
      K.path("M51.6 6h3.4l-3.4 3.4h3.4", { w: 1.7 * (o.stroke || 1) * weight, c: color, opacity }),
    );
  }
  const tx = x - box.x0 * s + (o.flip ? bw * s : 0);
  const ty = y - box.y0 * s;
  return K.group({ x: tx, y: ty, s, rotate: o.rotate || 0, flip: !!o.flip }, items);
}

/** A cup, drawn in one sitting: body, handle, rim, one curl of steam. */
function cup(x, y, w, o = {}) {
  const s = w / 66; // drawing box runs x 30..86, y 18..94
  const c = o.color || INK;
  const weight = (o.weight || 1) * 4.2;
  return K.group({ x: x - 30 * s, y: y - 18 * s, s }, [
    K.path("M34 42 38 86c.4 5 4 8 9 8h10c5 0 8.6-3 9-8l4-44", { w: weight, c }),
    K.path("M70 54c13 1 13 20 0 21", { w: weight, c }),
    K.path("M30 42h44", { w: weight, c }),
    K.path("M47 32c-5-6 5-9 0-16", { w: weight * 0.66, c, opacity: 0.6 }),
    K.path("M58 32c-5-6 5-9 0-16", { w: weight * 0.66, c, opacity: 0.6 }),
  ]);
}

/** One long breath: a single line that fills the page and never stops. */
function breath(x, y, w, o = {}) {
  const s = w / 220;
  return K.group({ x, y, s, box: { w: 220, h: 40, top: 0 } }, [
    K.path("M4 22c14-16 28-16 42 0s28 16 42 0 28-16 42 0 28 16 42 0 28-16 42 0", {
      w: 3.6 * (o.weight || 1),
      c: o.color || INK,
    }),
  ]);
}

/* ── page furniture ──────────────────────────────────────────────────── */

function footer(w, h, left = "mellowink.studio", right = "free to print · personal use") {
  return [
    K.line(18, h - 16, w - 18, h - 16, { w: 0.3, c: INK, opacity: 0.16 }),
    K.text(18, h - 10.5, left, { size: 7, tracking: 0.16, c: INK, opacity: 0.6 }),
    K.text(w - 18, h - 10.5, right, { size: 7, tracking: 0.16, c: INK, opacity: 0.6, align: "right" }),
  ];
}

const WEEK = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

/* ── the pieces ──────────────────────────────────────────────────────── */

/** January 2027 — the first sheet anyone prints. */
function calendarPage(w, h) {
  const m = 18;
  const right = w - m;
  const colW = (right - m) / 7;
  const gridTop = 60;
  const gridBottom = h - 30;
  const rowH = (gridBottom - gridTop) / 5;

  // January 2027 starts on a Friday; weeks run Monday to Sunday.
  const first = 4;
  const items = [
    mark(m, 25, 27),
    K.text(m + 34, 40.5, "JANUARY", { size: 34, weight: 500, tracking: 0.12 }),
    K.text(right, 40.5, "2027", { size: 13, weight: 500, tracking: 0.24, c: RED, align: "right" }),
    K.line(m, 47, right, 47, { w: 0.45, c: INK }),
    K.line(m, 48.6, right, 48.6, { w: 0.25, c: INK, opacity: 0.35 }),
  ];

  WEEK.forEach((label, i) => {
    items.push(
      K.text(m + colW * (i + 0.5), 56, label, {
        size: 8,
        weight: 500,
        tracking: 0.16,
        align: "center",
        opacity: i > 4 ? 1 : 0.62,
        c: i > 4 ? RED : INK,
      }),
    );
  });

  for (let r = 0; r <= 5; r += 1) {
    items.push(K.line(m, gridTop + r * rowH, right, gridTop + r * rowH, { w: 0.25, c: INK, opacity: 0.28 }));
  }
  for (let col = 0; col <= 7; col += 1) {
    const x = m + col * colW;
    items.push(K.line(x, gridTop, x, gridBottom, { w: 0.25, c: INK, opacity: col === 0 || col === 7 ? 0.5 : 0.22 }));
  }

  for (let day = 1; day <= 31; day += 1) {
    const index = first + day - 1;
    const col = index % 7;
    const row = Math.floor(index / 7);
    const x = m + col * colW + 3;
    const y = gridTop + row * rowH + 12;
    items.push(
      K.text(x, y, String(day), {
        size: rowH > 30 ? 17 : 14,
        weight: 500,
        c: col > 4 ? RED : INK,
        opacity: col > 4 ? 0.92 : 1,
      }),
    );
    // a hair rule inside every cell, for the thing you have to remember
    items.push(K.line(x, y + 5, m + (col + 1) * colW - 3, y + 5, { w: 0.2, c: INK, opacity: 0.12 }));
  }

  items.push(...footer(w, h));
  return { w, h, items };
}

/** Sleeping cat tracker — one line for every day you kept it. */
function trackerPage(w, h) {
  const m = 18;
  const right = w - m;
  const top = 66;
  const rows = 31;
  const rowH = (h - 34 - top) / rows;
  const items = [
    K.text(m, 34, "A MONTH OF GOOD DAYS", { size: 22, weight: 500, tracking: 0.13 }),
    K.text(m, 43, "one line for every day you kept it", { size: 9.5, tracking: 0.02, opacity: 0.68 }),
    mark(right - 40, 30, 40, { zs: true }),
    // month, to be filled in
    K.text(m, 56, "MONTH", { size: 7, tracking: 0.2, opacity: 0.55 }),
    K.line(m + 18, 56, m + 88, 56, { w: 0.3, c: INK, opacity: 0.5 }),
    K.text(m + 96, 56, "THE ONE THING", { size: 7, tracking: 0.2, opacity: 0.55 }),
    K.line(m + 140, 56, right - 40, 56, { w: 0.3, c: INK, opacity: 0.5 }),
    K.text(right, 56, "DONE", { size: 7, tracking: 0.2, opacity: 0.55, align: "right" }),
    K.line(right - 30, top - 4, right - 30, h - 30, { w: 0.3, c: INK, opacity: 0.26 }),
  ];

  for (let i = 0; i < rows; i += 1) {
    const y = top + i * rowH;
    const cap = y + rowH * 0.62;
    items.push(K.text(m + 7, cap, String(i + 1), { size: 8, align: "right", opacity: 0.5 }));
    // the line you write on
    items.push(K.line(m + 12, cap + 1.4, right - 38, cap + 1.4, { w: 0.28, c: INK, opacity: 0.34 }));
    if (i === 0 || (i + 1) % 7 === 0) {
      items.push(K.line(m, y, right, y, { w: 0.35, c: INK, opacity: 0.3 }));
    }
  }

  items.push(...footer(w, h));
  return { w, h, items };
}

/** The week — undated, seven lined days and a margin for notes. */
function plannerPage(w, h) {
  const m = 18;
  const right = w - m;
  const top = 64;
  const rowH = (h - 34 - top) / 7;
  const items = [
    K.text(m, 34, "THE WEEK", { size: 28, weight: 500, tracking: 0.12 }),
    K.text(m, 43, "no dates — start it on any Monday", { size: 9.5, opacity: 0.68 }),
    mark(right - 36, 28, 36),
    K.line(m, top - 6, right, top - 6, { w: 0.4, c: INK }),
  ];

  WEEK.forEach((day, i) => {
    const y = top + i * rowH;
    items.push(
      K.text(m, y + 6, day, { size: 8.5, weight: 500, tracking: 0.18, opacity: 0.62 }),
      K.line(m, y + rowH - 0.5, right, y + rowH - 0.5, { w: 0.3, c: INK, opacity: 0.22 }),
      K.line(m + 22, y + rowH * 0.42, right - 44, y + rowH * 0.42, { w: 0.22, c: INK, opacity: 0.15 }),
      K.line(m + 22, y + rowH * 0.72, right - 44, y + rowH * 0.72, { w: 0.22, c: INK, opacity: 0.15 }),
    );
  });
  // the notes margin
  items.push(K.line(right - 40, top, right - 40, h - 34, { w: 0.3, c: INK, opacity: 0.3 }));
  items.push(K.text(right - 36, top + 6, "NOTES", { size: 7, tracking: 0.2, opacity: 0.5 }));

  items.push(...footer(w, h));
  return { w, h, items };
}

/** Three prints in one file: the cat, the kettle, one long breath. */
function printPage(w, h, which) {
  const frame = 24;
  const m = frame;
  const right = w - frame;
  const items = [
    K.line(m, m, right, m, { w: 0.2, c: INK, opacity: 0.22 }),
    K.line(m, h - m, right, h - m, { w: 0.2, c: INK, opacity: 0.22 }),
    K.line(m, m, m, h - m, { w: 0.2, c: INK, opacity: 0.22 }),
    K.line(right, m, right, h - m, { w: 0.2, c: INK, opacity: 0.22 }),
  ];

  const caption = (label) =>
    K.text(w / 2, 206, label, { size: 9, tracking: 0.28, align: "center", opacity: 0.55 });

  if (which === "cat") {
    items.push(mark(w / 2 - 54, 112, 108, { zs: true, stroke: 0.62 }));
    items.push(caption("MISO, ASLEEP"));
  }
  if (which === "kettle") {
    items.push(cup(w / 2 - 31, 112, 62, { weight: 0.95 }));
    items.push(caption("THE CUP"));
  }
  if (which === "breath") {
    items.push(breath(w / 2 - 78, 150, 156, { weight: 0.72 }));
    items.push(caption("ONE LONG BREATH"));
  }

  items.push(
    K.text(right, h - m / 2, "mellowink.studio", { size: 6.5, tracking: 0.16, align: "right", opacity: 0.45 }),
    mark(m + 4, h - m / 2 - 4.6, 11, { opacity: 0.5 }),
  );
  return { w, h, items };
}

/** Twelve stickers on one sheet, cut on the dashes. */
function stickerPage(w, h) {
  const m = 18;
  const cols = 3;
  const rows = 4;
  const cellW = (w - m * 2) / cols;
  const cellH = (h - 46 - 20) / rows;
  const items = [
    K.text(m, 34, "MISO STICKERS", { size: 20, weight: 500, tracking: 0.14 }),
    K.text(w - m, 34, "cut on the dashes", { size: 8, tracking: 0.14, align: "right", opacity: 0.55 }),
    K.line(m, 40, w - m, 40, { w: 0.3, c: INK, opacity: 0.28 }),
  ];

  const variants = [
    { only: "full", zs: true },
    { only: "head" },
    { only: "full", flip: true },
    { only: "full", rotate: -7 },
    { only: "head", flip: true },
    { only: "full", weight: 1.3 },
    { only: "full", rotate: 6, zs: true },
    { only: "head", rotate: -5 },
    { only: "full", flip: true, rotate: 5 },
    { only: "full", zs: true, rotate: -4 },
    { only: "head", flip: true },
    { only: "full", weight: 0.85, flip: true },
  ];

  variants.forEach((v, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = m + cellW * (col + 0.5);
    const cy = 46 + cellH * (row + 0.5);
    const r = Math.min(cellW, cellH) / 2 - 4;
    items.push(K.circle(cx, cy, r, { w: 0.3, stroke: INK, opacity: 0.28, dash: [2.2, 2.6] }));

    const isHead = v.only === "head";
    const aspect = isHead ? 35 / 44 : 103 / (v.zs ? 61.5 : 44);
    let wc = isHead ? r * 1.25 * aspect : r * 1.5;
    let hc = wc / aspect;
    const cap = r * 1.25;
    if (hc > cap) {
      hc = cap;
      wc = hc * aspect;
    }
    items.push(mark(cx - wc / 2, cy - hc / 2, wc, { ...v, stroke: 0.8 }));
  });

  items.push(...footer(w, h));
  return { w, h, items };
}

/** Phone wallpaper: blush sheet, the cat low and centred, a signature under it. */
function phonePage() {
  const w = 1170;
  const h = 2532;
  const items = [
    K.rect(0, 0, w, h, { fill: BLUSH }),
    K.rect(0, 0, w, h, { fill: PAPER, opacity: 0.4 }),
    mark(w / 2 - 350, 1010, 700, { zs: true, stroke: 0.95 }),
    K.text(w / 2, 1552, "MELLOWINK", { size: 24, tracking: 0.46, align: "center", opacity: 0.55 }),
  ];
  return { w, h, items };
}

/** Desktop wallpaper: one line, almost empty, on purpose. */
function desktopPage() {
  const w = 2560;
  const h = 1440;
  const items = [
    K.rect(0, 0, w, h, { fill: PAPER }),
    mark(210, 210, 420, { zs: true, stroke: 0.8 }),
    breath(170, 690, 2220, { weight: 0.32, color: INK }),
    K.text(w - 170, h - 120, "MELLOWINK STUDIO", { size: 18, tracking: 0.42, align: "right", opacity: 0.45 }),
  ];
  return { w, h, items };
}

const A4 = [210, 297];
const LETTER = [216, 279];

const PIECES = [
  {
    slug: "january-2027",
    kind: "pdf",
    title: "January 2027",
    pages: () => [calendarPage(...A4), calendarPage(...LETTER)],
  },
  {
    slug: "sleeping-cat-tracker",
    kind: "pdf",
    title: "Sleeping cat tracker",
    pages: () => [trackerPage(...A4), trackerPage(...LETTER)],
  },
  {
    slug: "quiet-week-planner",
    kind: "pdf",
    title: "The week",
    pages: () => [plannerPage(...A4), plannerPage(...LETTER)],
  },
  {
    slug: "slow-days-print-set",
    kind: "pdf",
    title: "Slow Days: three prints",
    pages: () => [
      printPage(...A4, "cat"),
      printPage(...A4, "kettle"),
      printPage(...A4, "breath"),
    ],
  },
  {
    slug: "cat-sticker-sheet",
    kind: "pdf",
    title: "Sleeping cat stickers",
    pages: () => [stickerPage(...A4)],
  },
  { slug: "blush-paper-wallpaper", kind: "png", title: "Blush paper", pages: () => [phonePage()] },
  { slug: "ink-line-desktop", kind: "png", title: "Ink line desktop", pages: () => [desktopPage()] },
];

/* ── renderers ───────────────────────────────────────────────────────── */

function hex(c) {
  return c || INK;
}

/** Draw a page of primitives. `scale` converts design units to points. */
function drawPdfPage(doc, items, scale, inGroup = false) {
  for (const item of items) {
    if (item.k === "group") {
      const { x, y, s, flip, rotate } = item.tf;
      doc.save();
      doc.translate(x * scale, y * scale);
      if (rotate) doc.rotate(rotate);
      doc.scale(flip ? -s : s, s);
      drawPdfPage(doc, item.items, scale, true);
      doc.restore();
      continue;
    }

    const sw = (o) => Math.max((o.w ?? 0.35) * (inGroup ? 1 : scale), 0.05);
    const op = (o) => o.opacity ?? 1;
    const P = (v) => v * scale;

    switch (item.k) {
      case "path": {
        doc.path(item.d);
        if (item.fill && !item.stroke) {
          doc.fillColor(hex(item.c), op(item)).fill();
        } else {
          doc.lineWidth(sw(item)).strokeColor(hex(item.c), op(item)).lineCap("round").lineJoin("round");
          if (item.dash) doc.dash(item.dash[0], { space: item.dash[1] });
          doc.stroke();
          if (item.dash) doc.undash();
        }
        break;
      }
      case "line": {
        doc
          .lineWidth(sw(item))
          .strokeColor(hex(item.c), op(item))
          .lineCap("round")
          .moveTo(P(item.x1), P(item.y1))
          .lineTo(P(item.x2), P(item.y2))
          .stroke();
        break;
      }
      case "rect": {
        if (item.fill) {
          doc
            .fillColor(hex(item.fill === true ? item.c : item.fill), op(item))
            .rect(P(item.x), P(item.y), P(item.w), P(item.h))
            .fill();
        } else {
          doc
            .lineWidth(sw(item))
            .strokeColor(hex(item.stroke || item.c), op(item))
            .rect(P(item.x), P(item.y), P(item.w), P(item.h))
            .stroke();
        }
        break;
      }
      case "circle": {
        if (item.fill) {
          doc
            .fillColor(hex(item.fill === true ? item.c : item.fill), op(item))
            .circle(P(item.cx), P(item.cy), P(item.r))
            .fill();
        } else {
          doc
            .lineWidth(sw(item))
            .strokeColor(hex(item.stroke || item.c), op(item))
            .circle(P(item.cx), P(item.cy), P(item.r));
          if (item.dash) doc.dash(item.dash[0], { space: item.dash[1] });
          doc.stroke();
          if (item.dash) doc.undash();
        }
        break;
      }
      case "text": {
        // Text is only ever placed on the page, never inside a scaled group,
        // so its size is already in points.
        doc
          .font(item.weight === 500 ? path.join(FONT_DIR, "jost-500.ttf") : path.join(FONT_DIR, "jost-400.ttf"))
          .fontSize(item.size)
          .fillColor(hex(item.c), op(item))
          .text(item.s, P(item.x), P(item.y), {
            baseline: "alphabetic",
            characterSpacing: (item.tracking || 0) * item.size,
            lineBreak: false,
          });
        break;
      }
    }
  }
}

/* text in groups is drawn with the group already applied, so its size is in
   design units; the plain page pass keeps points. */

function svgFor(page, scale) {
  const parts = [`<rect width="${page.w}" height="${page.h}" fill="${page.bg || PAPER}"/>`];
  for (const item of page.items) parts.push(svgItem(item, scale, null));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${page.w * scale}" height="${page.h * scale}" viewBox="0 0 ${page.w} ${page.h}">
${parts.join("\n")}
</svg>`;
}

function svgItem(item, scale) {
  const open = "";
  const close = "";
  const sw = (o) => `${o.w ?? 0.35}`;
  const op = (o) => (o.opacity !== undefined ? ` opacity="${o.opacity}"` : "");
  const dash = (o) => (o.dash ? ` stroke-dasharray="${o.dash[0]} ${o.dash[1]}"` : "");

  switch (item.k) {
    case "path":
      if (item.fill && !item.stroke) return `${open}<path d="${item.d}" fill="${hex(item.c)}"${op(item)}/>${close}`;
      return `${open}<path d="${item.d}" fill="none" stroke="${hex(item.c)}" stroke-width="${sw(item)}" stroke-linecap="round" stroke-linejoin="round"${dash(item)}${op(item)}/>${close}`;
    case "line":
      return `${open}<line x1="${item.x1}" y1="${item.y1}" x2="${item.x2}" y2="${item.y2}" stroke="${hex(item.c)}" stroke-width="${sw(item)}" stroke-linecap="round"${op(item)}/>${close}`;
    case "rect":
      if (item.fill) return `${open}<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" fill="${hex(item.fill === true ? item.c : item.fill)}"${op(item)}/>${close}`;
      return `${open}<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" fill="none" stroke="${hex(item.stroke || item.c)}" stroke-width="${sw(item)}"${op(item)}/>${close}`;
    case "circle":
      if (item.fill) return `${open}<circle cx="${item.cx}" cy="${item.cy}" r="${item.r}" fill="${hex(item.fill === true ? item.c : item.fill)}"${op(item)}/>${close}`;
      return `${open}<circle cx="${item.cx}" cy="${item.cy}" r="${item.r}" fill="none" stroke="${hex(item.stroke || item.c)}" stroke-width="${sw(item)}"${dash(item)}${op(item)}/>${close}`;
    case "text":
      return `${open}${svgText(item)}${close}`;
    case "group": {
      const { x, y, s, flip, rotate } = item.tf;
      const t = `translate(${x} ${y})${rotate ? ` rotate(${rotate})` : ""} scale(${flip ? -s : s} ${s})`;
      const kids = item.items.map((child) => svgItem(child, scale, null)).join("");
      return `<g transform="${t}">${kids}</g>`;
    }
  }
  return "";
}

/** Text as outlines, placed from the atlas — the only way sharp can draw Jost. */
function svgText(item) {
  const weight = String(item.weight || 400);
  const font = ATLAS[weight] || ATLAS["400"];
  const size = item.size * 0.352778; // pt -> mm (design units)
  const tracking = (item.tracking || 0) * size;
  const glyphs = [...item.s];
  const widths = glyphs.map((ch) => ((font.chars[ch]?.w ?? font.chars[" "]?.w ?? 0) / font.upem) * size);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(glyphs.length - 1, 0);
  let x = item.x;
  if (item.align === "center") x -= total / 2;
  if (item.align === "right") x -= total;
  const y = item.y;
  let out = "";
  let cx = x;
  glyphs.forEach((ch, i) => {
    const glyph = font.chars[ch];
    if (glyph && glyph.d) {
      out += `<path d="${glyph.d}" fill="${hex(item.c)}" fill-opacity="${item.opacity ?? 1}" transform="translate(${cx.toFixed(3)} ${y}) scale(${(size / font.upem).toFixed(6)} ${(-size / font.upem).toFixed(6)})"/>`;
    }
    cx += widths[i] + tracking;
  });
  return out;
}

/* ── output ──────────────────────────────────────────────────────────── */

async function buildPiece(piece) {
  const pages = piece.pages();

  if (piece.kind === "pdf") {
    const file = path.join(OUT_FILES, `${piece.slug}.pdf`);
    const doc = new PDFDocument({
      size: [pages[0].w * MM, pages[0].h * MM],
      margin: 0,
      autoFirstPage: false,
      compress: true,
      info: {
        Title: piece.title,
        Author: "MellowInk Studio",
        Subject: "Free printable · personal use",
        Creator: "MellowInk Studio",
      },
    });
    const stream = fs.createWriteStream(file);
    doc.pipe(stream);
    for (const page of pages) {
      doc.addPage({ size: [page.w * MM, page.h * MM], margin: 0 });
      doc.rect(0, 0, page.w * MM, page.h * MM).fill(page.bg || PAPER);
      drawPdfPage(doc, page.items, MM);
    }
    doc.end();
    await new Promise((resolve, reject) => {
      stream.on("finish", resolve);
      stream.on("error", reject);
    });
    const kb = Math.round(fs.statSync(file).size / 1024);
    console.log(`  files/${piece.slug}.pdf  ${pages.length}p  ${kb} KB`);
  } else {
    const page = pages[0];
    const file = path.join(OUT_FILES, `${piece.slug}.png`);
    await sharp(Buffer.from(svgFor(page, 1)), { density: 72 })
      .png({ compressionLevel: 9 })
      .toFile(file);
    const kb = Math.round(fs.statSync(file).size / 1024);
    console.log(`  files/${piece.slug}.png  ${page.w}x${page.h}  ${kb} KB`);
  }

  // every page can be proofed with PREVIEW_ALL=1
  if (process.env.PREVIEW_ALL) {
    for (const [i, page] of pages.entries()) {
      if (i === 0) continue;
      await sharp(Buffer.from(svgFor(page, 1000 / page.w)), { density: 72 })
        .png()
        .toFile(path.join(OUT_PREVIEWS, `${piece.slug}-p${i + 1}.png`));
    }
  }

  // preview, 1000px wide, same drawing
  const first = pages[0];
  const scale = 1000 / first.w;
  const previewSvg = svgFor(first, scale);
  const preview = path.join(OUT_PREVIEWS, `${piece.slug}.png`);
  await sharp(Buffer.from(previewSvg), { density: 72 })
    .resize({ width: 1000 })
    .png({ compressionLevel: 9 })
    .toFile(preview);
  console.log(`  previews/${piece.slug}.png`);
}

fs.mkdirSync(OUT_FILES, { recursive: true });
fs.mkdirSync(OUT_PREVIEWS, { recursive: true });

for (const piece of PIECES) {
  console.log(piece.slug);
  await buildPiece(piece);
}
console.log("done");
