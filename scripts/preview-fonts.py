#!/usr/bin/env python3
"""Outline the webfonts so sharp can draw type in the design previews.

sharp has no access to webfonts, so every glyph is outlined once into
scripts/preview-fonts.json, keyed by family and weight. Run after a font
version bump:

    python3 scripts/preview-fonts.py
"""

import json
import pathlib

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

CHARS = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    "abcdefghijklmnopqrstuvwxyz"
    "0123456789"
    " .,:;!?'’\"()&/+-%№×·©"
)

FAMILIES = {
    "jost": ("@fontsource/jost/files/jost-latin-{w}-normal.woff2", (400, 500)),
    "nunito": (
        "@fontsource/nunito-sans/files/nunito-sans-latin-{w}-normal.woff2",
        (400, 600, 700),
    ),
}

OUT = pathlib.Path("scripts/preview-fonts.json")


def main() -> int:
    atlas: dict[str, dict] = {}
    for family, (pattern, weights) in FAMILIES.items():
        atlas[family] = {}
        for weight in weights:
            path = pathlib.Path("node_modules") / pattern.format(w=weight)
            font = TTFont(path)
            upem = font["head"].unitsPerEm
            glyphs = font.getGlyphSet()
            cmap = font.getBestCmap()
            hmtx = font["hmtx"]
            chars: dict[str, dict] = {}
            for ch in CHARS:
                name = cmap.get(ord(ch))
                if not name:
                    continue
                pen = SVGPathPen(glyphs)
                glyphs[name].draw(pen)
                d = pen.getCommands()
                if not d:
                    continue
                chars[ch] = {"d": d, "w": hmtx[name][0]}
            atlas[family][str(weight)] = {"upem": upem, "chars": chars}
            print(f"{family} {weight}: {len(chars)} glyphs")
    OUT.write_text(json.dumps(atlas, separators=(",", ":")))
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
