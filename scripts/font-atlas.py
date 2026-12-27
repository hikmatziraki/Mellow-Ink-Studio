#!/usr/bin/env python3
"""Outline the glyphs the printable previews need.

The print files embed Jost properly (selectable text). The preview PNGs are
drawn by sharp, which has no access to the webfont, so every glyph it needs is
outlined once into scripts/font-atlas.json and placed by the build script.

Run:  python3 scripts/font-atlas.py
"""
import json
import pathlib
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

CHARS = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    "abcdefghijklmnopqrstuvwxyz"
    "0123456789"
    " .,:;!?·—–'’\"()&/+-%№…"
)
SRC = pathlib.Path("node_modules/@fontsource/jost/files")
OUT = pathlib.Path("scripts/font-atlas.json")


def main() -> int:
    atlas: dict[str, dict] = {}
    for weight in (400, 500):
        font = TTFont(SRC / f"jost-latin-{weight}-normal.woff2")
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
            chars[ch] = {"d": pen.getCommands(), "w": hmtx[name][0]}
        atlas[str(weight)] = {"upem": upem, "chars": chars}
    OUT.write_text(json.dumps(atlas, separators=(",", ":")))
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
