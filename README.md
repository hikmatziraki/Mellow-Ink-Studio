# MellowInk Studio

A mobile-first website for a small illustration studio: seven free line-art printables and a
short list of honest recommendations. **Everything on the site is free** — there is no shop, no
checkout and no account. Most visitors arrive from Pinterest on a phone, so every page is
designed at 390 px first.

The mascot is a sleeping line-art cat. He draws himself in one ink stroke on first load, then
stays still. The hero is a tear-off calendar: swipe or tap the tab and today's page peels away to
reveal the free January 2027 printable.

```
Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Motion · Supabase (Postgres, Auth, Storage)
```

---

## Pages

| Route                    | What it does                                                              |
| ------------------------ | ------------------------------------------------------------------------- |
| `/`                      | Hero (cat + tear-off calendar), three free pages, the all-free line, signup |
| `/freebies`              | All seven printables with a direct download each, no email wall           |
| `/p/[slug]`              | One printable: preview, one line about it, the file, the licence          |
| `/shop`                  | 308 to `/freebies` — the address is kept so old links still work          |
| `/picks`                 | Planners, frames, art supplies with a short personal note on each         |
| `/about`                 | The studio and the cat                                                    |
| `/privacy`               | What is collected, why, and how to have it deleted                        |
| `/affiliate-disclosure`  | Plain-language affiliate / Amazon Associate statement                     |
| `/admin`                 | Owner-only, in Dari and RTL: edit the printables and the picks, see counts |

Data lives in four tables the site actually uses: `images`, `picks`, `subscribers`, `events`.
See `supabase/README.md` for the map.

---

## The printables

`public/files/*` are the real files people download, and `public/previews/*` are the images the
site shows. Both come from one place, `scripts/build-printables.mjs`.

Every sheet is described once as geometry in millimetres in that script and drawn twice: by
PDFKit for the print file (text stays selectable, Jost embedded) and through SVG + sharp for the
preview. The cat is the same five paths as `public/brand/logo-mark.svg`.

```bash
python3 scripts/font-atlas.py                     # outlined glyphs for the previews (committed)
python3 -c "from fontTools.ttLib import TTFont; f=TTFont('node_modules/@fontsource/jost/files/jost-latin-500-normal.woff2'); f.flavor=None; f.save('/tmp/brand-fonts/jost-500.ttf')"
node scripts/build-printables.mjs                 # PDFs + PNGs + previews
PREVIEW_ALL=1 node scripts/build-printables.mjs   # also proofs pages 2 and 3
```

| File | What it is |
| --- | --- |
| `january-2027.pdf` | 2 pages: A4 and US Letter, weekends in red |
| `sleeping-cat-tracker.pdf` | 2 pages: 31 ruled days and a tick margin |
| `quiet-week-planner.pdf` | 2 pages: seven lined days, a notes margin |
| `slow-days-print-set.pdf` | 3 pages: the cat, the cup, one long breath |
| `cat-sticker-sheet.pdf` | 1 page: twelve stickers on dashed circles |
| `blush-paper-wallpaper.png` | 1170 × 2532 |
| `ink-line-desktop.png` | 2560 × 1440 |

---

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your Supabase values
npm run dev                  # http://localhost:3000
```

The site renders without Supabase (seed content from `lib/studio.ts`), so you can look at the
design before the database exists. The admin area shows a "connect Supabase" notice until it is
configured.

### Environment variables

All of them are documented in `.env.example`. The important rule:

- `NEXT_PUBLIC_*` keys are visible in the browser. Only the Supabase URL and the **anon** key
  belong there.
- `SUPABASE_SERVICE_ROLE_KEY` is a secret. It is only read inside server code
  (`lib/supabase-server.ts`, used by API routes) and must never be prefixed with `NEXT_PUBLIC_`.
- `.env.local` is git-ignored. Nothing secret is committed to this repository.

---

## Design system

| Token   | Value     | Use                                  |
| ------- | --------- | ------------------------------------ |
| `red`   | `#9E0B0F` | The one accent: tabs, links, buttons |
| `blush` | `#F8D8CF` | Paper backing, quiet surfaces        |
| `ink`   | `#151318` | Text, lines                          |
| `paper` | `#FFF9F5` | Page background                      |

- **Headings** — Jost. **Body** — Zen Kaku Gothic New. Both self-hosted via `@fontsource`
  (no Google Fonts request, no layout shift, no third-party font CDN).
- A very light SVG paper grain sits on the body — texture, not a gradient.
- The only things that move by themselves are the cat's first stroke and the calendar's tear.
  Every other motion is a response to a tap, drag, or page change.
- `prefers-reduced-motion: reduce` removes the drawing, the page peel and the card exits
  (transitions collapse to ~0 ms in `app/globals.css`).

---

## Security notes

- **RLS everywhere.** The public can `select` only `is_published = true` rows and can `insert`
  into `subscribers` / `events` only. Admin writes require an authenticated session.
- **No secrets in the repo.** `.env.example` has empty values; `.env*.local` is ignored.
- **Input validation** happens in two layers: route handlers (`/api/subscribe`, `/api/track`)
  and database constraints (`check` on email shape, event type allow-list, length caps).
- **Spam limits:** per-IP throttling in the API routes, plus a unique index on `subscribers.email`
  and a DB trigger that rejects more than 20 signups per hour from the same address prefix.
- Admin file uploads are capped at 15 MB and filenames are sanitised before hitting Storage.

---

## Affiliate rules

- Every affiliate link points **directly at the store's product page** — no redirect domains,
  no shorteners, no intermediate hop on this site.
- Items flagged `is_amazon` render "As an Amazon Associate I earn from qualifying purchases."
  directly beside the link, and outbound affiliate links carry `rel="sponsored nofollow"`.
- `/picks` shows the disclosure above the list, and `/affiliate-disclosure` explains it plainly.

---

## SEO

- Per-page titles and descriptions, canonical paths, Open Graph + Twitter cards.
- A generated Open Graph image at `/opengraph-image` (1200 × 630).
- `app/sitemap.ts` and `app/robots.ts` (admin and API are disallowed).
- Pinterest domain-verification tag wired to `NEXT_PUBLIC_PINTEREST_VERIFICATION`.
- Web app manifest and a hand-drawn SVG favicon.

---

## Deploy

1. Push to GitHub.
2. Import the repo in Vercel — the framework is detected automatically.
3. Add the environment variables from `.env.example` in **Project → Settings → Environment
   Variables** (set `NEXT_PUBLIC_SITE_URL` to the production domain).
4. Deploy, then test on a real phone.

---

## Project layout

```
app/                 routes, metadata, OG image, sitemap, API handlers
  admin/             owner-only dashboard + server actions
components/          cat, tear-off calendar, cards, forms, chrome
lib/                 Supabase clients, content queries, types, helpers
supabase/migrations/ SQL for tables, RLS, storage   (added in Step 2)
```

Artwork in `components/art-frame.tsx` and `components/sleeping-cat.tsx` is original placeholder
line art. No product photography and no copyrighted characters are used anywhere.
