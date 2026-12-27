#!/usr/bin/env python3
"""Unpack the Jost webfonts into TTFs that PDFKit can embed.

The site loads Jost from @fontsource as woff2. PDFKit wants a plain TTF, and
the print files must look exactly like the site, so the same files are
converted once and kept in scripts/fonts.

    python3 scripts/fonts.py
"""

import pathlib

from fontTools.ttLib import TTFont

OUT = pathlib.Path(__file__).parent / "fonts"
WEIGHTS = (400, 500)


def main() -> int:
    OUT.mkdir(exist_ok=True)
    for weight in WEIGHTS:
        src = pathlib.Path(f"node_modules/@fontsource/jost/files/jost-latin-{weight}-normal.woff2")
        font = TTFont(src)
        font.flavor = None
        dest = OUT / f"jost-{weight}.ttf"
        font.save(dest)
        print(f"{dest} ({dest.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
