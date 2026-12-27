# MellowInk Studio — brand files

One drawing, five paths, one line weight. The cat is not an illustration; it is the
signature. The same path data draws the site's cat (`components/ink/marks.tsx`) and
every file below, so the mark on a pad and the mark in the tab are the same stroke.

## Files

| File | Use |
| --- | --- |
| `logo-mark.svg` | Ink mark on light paper. The default. |
| `logo-mark-red.svg` | Accent mark. For one small, deliberate use — never a large block. |
| `logo-mark-onink.svg` | Paper-white mark on ink `#151318`. |
| `logo-lockup.svg` | Mark + `MELLOWINK` wordmark (Jost 500, outlined). Tight, horizontal. |
| `logo-lockup-red.svg` | All-red lockup. |
| `logo-lockup-onink.svg` | Paper-white lockup on ink. |
| `icon.svg` | App icon / favicon: head only, 32px tile, `#FFF9F5` ground. Live at `app/icon.svg`. |
| `brand-sheet.png` | Contact sheet: lockup, mark, icon, reversed mark, and the mark at 48/32/16px. |
| `logo-mark-1024.png`, `logo-mark-red-1024.png`, `logo-lockup-2000.png`, `icon-512.png` | Raster exports. |

## Colour

- Ink `#151318`
- Accent red `#9E0B0F`
- Paper `#FFF9F5`

No gradients, no shadows, no third colour. If a surface is not one of these three,
the mark does not go on it.

## Space and size

- Clear space on all sides: 10 units in the mark's own 124 × 80 box — roughly the
  height of the cat's ear. Nothing enters it, no rule, no crop edge.
- Minimum size: 32 px for the mark and lockup on screen, 16 px only for `icon.svg`.
  Below that the eye and nose close up; use the icon instead.
- Never stretch, never re-weight the stroke, never set the mark inside another
  outline or a tinted card. The line is the whole idea.

## Regenerating the rasters

`sharp` is a dev dependency:

```sh
node -e 'require("sharp")("public/brand/logo-lockup.svg",{density:600}).resize({width:2000}).png().toFile("public/brand/logo-lockup-2000.png")'
```
