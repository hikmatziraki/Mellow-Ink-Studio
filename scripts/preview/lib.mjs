/**
 * A small drawing kit for design previews.
 *
 * The previews have to look like the real site, and the sandbox has no
 * browser, so they are composed as SVG here and rasterised with sharp. Type
 * is drawn from outlined glyphs (scripts/preview-fonts.json) because sharp
 * cannot see webfonts. Product plates are the actual PNGs the site serves,
 * resized and masked, so the previews never show invented artwork.
 */

import sharp from "sharp";
import { readFileSync } from "node:fs";

const atlas = JSON.parse(readFileSync("scripts/preview-fonts.json", "utf8"));

export const C = {
  paper: "#FFF9F5",
  card: "#FFFDFB",
  cream: "#F4EAE0",
  blush: "#F3D8D0",
  rose: "#DDA99D",
  red: "#9E0B0F",
  ink: "#302523",
  neutral: "#E9DED5",
  muted: "#796B64",
};

const CAT_HEAD_BOX = { x: 80, y: 17, w: 53, h: 55 };

const CAT = [
  "M86 45C82 32 68 24 52 25 36 26 24 34 20 46",
  "M20 46c-10 2-14 12-6 16 6 3 12 0 13-4",
  "M88 55C84 49 86 40 90 36L92 21l9 10c3-2 6-2 9 1l5-12 3 18c1 12-7 22-18 22-6 0-10-2-12-5z",
  "M94 45c2.2 2.2 4.6 2.2 6.8 0",
  "M102 51l2.2 1.8-2.2 1.6",
];

function face(family, weight) {
  const f = atlas[family]?.[String(weight)];
  if (!f) throw new Error(`no atlas for ${family} ${weight}`);
  return f;
}

export function measure(str, { family = "nunito", weight = 400, size = 16, tracking = 0 } = {}) {
  const f = face(family, weight);
  const scale = size / f.upem;
  let w = 0;
  for (const ch of str) {
    const g = f.chars[ch];
    w += (g ? g.w * scale : size * 0.28) + tracking * size;
  }
  return w - (str.length ? tracking * size : 0);
}

function glyphs(str, { family, weight, size, tracking, x, y, fill, opacity = 1 }) {
  const f = face(family, weight);
  const scale = size / f.upem;
  const out = [];
  let cx = x;
  for (const ch of str) {
    const g = f.chars[ch];
    if (g) {
      out.push(
        `<path transform="translate(${cx.toFixed(2)} ${y}) scale(${scale.toFixed(4)} ${(-scale).toFixed(4)})" d="${g.d}"/>`,
      );
      cx += g.w * scale;
    } else {
      cx += size * 0.28;
    }
    cx += tracking * size;
  }
  const o = opacity === 1 ? "" : ` opacity="${opacity}"`;
  return `<g fill="${fill}"${o}>${out.join("")}</g>`;
}

export function sheet(w, h, bg = C.paper) {
  const base = [];
  const top = [];
  const shadow = [];
  const images = [];

  const T = (str, opts) => {
    const o = {
      family: "nunito",
      weight: 400,
      size: 16,
      tracking: 0,
      x: 0,
      y: 0,
      fill: C.ink,
      opacity: 1,
      layer: "top",
    };
    const m = { ...o, ...opts };
    (m.layer === "base" ? base : top).push(glyphs(str, m));
  };

  return {
    w,
    h,

    /** text with its baseline at y, starting at x */
    text: T,

    /** how wide a string will be, in the same units */
    width: measure,

    /** text ending at x */
    textRight(str, opts = {}) {
      const m = { family: "nunito", weight: 400, size: 16, tracking: 0, y: 0, fill: C.ink, ...opts };
      const width = measure(str, m);
      T(str, { ...m, x: m.x - width });
    },

    /** text centred on x */
    textCenter(str, opts = {}) {
      const m = { family: "nunito", weight: 400, size: 16, tracking: 0, y: 0, fill: C.ink, ...opts };
      const width = measure(str, m);
      T(str, { ...m, x: m.x - width / 2 });
    },

    rect(x, y, rw, rh, o = {}) {
      const { fill = "none", rx = 0, stroke = null, sw = 1, layer = "base", opacity = 1 } = o;
      const s = stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : "";
      const el = `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="${rx}" fill="${fill}"${s} opacity="${opacity}"/>`;
      (layer === "top" ? top : base).push(el);
    },

    line(x1, y1, x2, y2, o = {}) {
      const { stroke = C.neutral, sw = 1, layer = "base" } = o;
      const el = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
      (layer === "top" ? top : base).push(el);
    },

    /** the sleeping cat, at any size, drawn to the mark's 124 x 80 box */
    cat(x, y, width, o = {}) {
      const { stroke = C.ink, sw = 6 } = o;
      const s = width / 124;
      const paths = CAT.map((d) => `<path d="${d}"/>`).join("");
      top.push(
        `<g transform="translate(${x} ${y}) scale(${s.toFixed(3)})" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`,
      );
    },

    /** the cat's head alone, for marks smaller than about 40px */
    catHead(x, y, width, o = {}) {
      const { stroke = C.ink, sw = 6 } = o;
      const s = width / CAT_HEAD_BOX.w;
      const paths = CAT.slice(2)
        .map((d) => `<path d="${d}"/>`)
        .join("");
      top.push(
        `<g transform="translate(${x} ${y}) scale(${s.toFixed(3)}) translate(${-CAT_HEAD_BOX.x} ${-CAT_HEAD_BOX.y})" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`,
      );
    },

    /** a soft shadow under a card, blurred at render time */
    soft(x, y, rw, rh, o = {}) {
      const { rx = 2, fill = "rgba(48,37,35,0.16)" } = o;
      shadow.push(`<rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="${rx}" fill="${fill}"/>`);
    },

    /** a real product plate, resized to fit and masked to a hairline corner */
    plate(file, x, y, rw, rh, o = {}) {
      images.push({ file, x, y, w: rw, h: rh, rx: o.rx ?? 2 });
      if (o.frame !== false) {
        base.push(
          `<rect x="${x - 0.5}" y="${y - 0.5}" width="${rw + 1}" height="${rh + 1}" rx="${(o.rx ?? 2) + 1}" fill="none" stroke="${C.neutral}" stroke-width="1"/>`,
        );
      }
    },

    async render(outFile, { scale = 1 } = {}) {
      const svg = (parts) =>
        Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join("")}</svg>`,
        );

      const layers = [];

      if (shadow.length) {
        const blurred = await sharp(svg(shadow)).blur(18).png().toBuffer();
        layers.push({ input: blurred, top: 0, left: 0 });
      }

      layers.push({ input: svg(base), top: 0, left: 0 });

      for (const img of images) {
        const mask = Buffer.from(
          `<svg width="${img.w}" height="${img.h}"><rect width="${img.w}" height="${img.h}" rx="${img.rx}" fill="#fff"/></svg>`,
        );
        const buf = await sharp(img.file)
          .resize(Math.round(img.w), Math.round(img.h), { fit: "cover" })
          .composite([{ input: mask, blend: "dest-in" }])
          .png()
          .toBuffer();
        layers.push({ input: buf, top: Math.round(img.y), left: Math.round(img.x) });
      }

      if (top.length) layers.push({ input: svg(top), top: 0, left: 0 });

      await sharp({ create: { width: w, height: h, channels: 3, background: bg } })
        .composite(layers)
        .png({ compressionLevel: 9 })
        .toFile(outFile);

      if (scale !== 1) {
        const meta = await sharp(outFile).metadata();
        await sharp(outFile)
          .resize(Math.round(meta.width * scale))
          .toFile(outFile.replace(/\.png$/, `@${scale}x.png`));
      }

      return outFile;
    },
  };
}
