# MellowInk Studio

A mobile-first website for a small illustration studio: seven free line-art printables and a
short list of honest recommendations. **Everything on the site is free**: there is no shop, no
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
| `/`                      | Hero (tear-off card), three free pages, the all-free line, signup          |
| `/freebies`              | All seven printables as plates, each opening its own page                  |
| `/collections`           | The two sets: pages for paper, pages for screens                           |
| `/c/[slug]`              | One collection and the plates in it                                       |
| `/search`                | Search over titles, slugs and tags, no index and no request                |
| `/p/[slug]`              | One printable: plate, one line about it, facts, the file, the licence      |
| `/shop`                  | 308 to `/freebies`, so old links still work          |
| `/picks`                 | Planners, frames, art supplies with a short personal note on each         |
| `/about`                 | The studio and the cat                                                    |
| `/privacy`               | What is collected, why, and how to have it deleted                        |
| `/affiliate-disclosure`  | Plain-language affiliate / Amazon Associate statement                     |
| `/admin`                 | Owner only, in English: edit the printables and the picks, see the counts |

Data lives in four tables the site actually uses: `images`, `collections`, `picks`, `subscribers`,
plus `events` for counts.
See `supabase/README.md` for the map.

---

## The printables

`public/files/*` are the real files people download, and `public/previews/*` are the images the
site shows. Both come from one place, `scripts/build-printables.mjs`.

Every sheet is described once as geometry in millimetres in that script and drawn twice: by
PDFKit for the print file (text stays selectable, Jost embedded) and through SVG + sharp for the
preview. The cat is the same five paths as `public/brand/logo-mark.svg`.

```bash
python3 scripts/fonts.py                          # woff2 to TTF, into scripts/fonts (committed)
python3 scripts/font-atlas.py                     # outlined glyphs for the previews (committed)
node scripts/build-printables.mjs                 # PDFs + PNGs + previews
PREVIEW_ALL=1 node scripts/build-printables.mjs   # also proofs pages 2 and 3
node scripts/preview/stage1.mjs                   # design previews into docs/stage-1
```

The TTFs sit in `scripts/fonts`, so a fresh clone can rebuild every PDF without any setup.
`scripts/preview-fonts.py` does the same job for the design previews, which need outlined
Nunito Sans and Jost because sharp cannot read webfonts.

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

### The copy guard

No hyphen, no em dash, no en dash in anything a visitor can read. That rule is checked by a
command, not by memory:

```bash
npm run build
npm run check:copy                  # starts the built site, opens every route, fails on a hit
node scripts/check-copy.mjs --self-test   # proves the guard can fail
```

The check reads page text and the `alt`, `title`, `content`, `aria-label` and `placeholder`
attributes, plus the copy in the database when a Supabase key is present. URLs, file paths and
browser directives such as `width=device-width` are exempt, because the brief exempts them.

### The panel, in English

`/admin` is the whole studio in one place, left to right like the rest of the site:

| What | Where | How it works |
| --- | --- | --- |
| Pages and files | `/admin` | Fold a page open, then send the file straight from the phone. The browser asks for a signed upload ticket, puts the file into the `public` bucket itself, and only the object path is saved. Nothing bigger than 25 MB, and storage row level security still decides who may write. |
| Pin Kit | `/admin/pins/<slug>` | Title, description, alt text, hashtags, destination link and image link for one piece, each with a copy button. The copy is built from the studio's own words, and every forbidden character is turned into a space before it is shown. |
| Numbers | `/admin` | Views, downloads, outbound clicks and signups, bucketed by Asia/Kabul, so a download at 23:30 belongs to that day. Fourteen days of bars, seven days in a table, then three lists that answer where a visit came from, which country the network was in, and what it was read on, plus one line per visit. A field that never arrived says Not recorded instead of being guessed. |
| Subscribers | `/admin/subscribers` | The list, a delete button for anyone who asks to leave, and a CSV download. |
| Password | `/admin/password` | Change the password from the panel. The current one is asked for first, so a borrowed phone cannot lock the owner out. |
| Backup | `/admin/export/backup` | One JSON file: images, collections, picks, subscribers, settings, redirects and the last 20000 events. It asks the database with the signed in session, so row level security is the second lock. |

Both export routes answer a signed out visitor with a plain 401, and both send
`cache-control: no-store`.

A visit is written with a short step down rather than being thrown away: if the database
refuses the full row (a column it has not caught up with, a word its own check does not allow),
the visit is saved again with fewer fields, so the count never lies about how many people came.
`npm run test:admin` holds every key of the row against the list of columns the table really has.

To see what your own visit would record, open `/api/track` in the browser on the device you are
holding. It answers with the country, the device and the browser it read from that request, and it
stores nothing, so it is safe to open any time. If it says `Not recorded`, the request carried no
answer and the panel will print the same words instead of filling the gap.

```bash
npm run test:admin   # the Kabul day buckets and the Pin Kit copy, no browser needed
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

| Token     | Value     | Use                                     |
| --------- | --------- | --------------------------------------- |
| `red`     | `#9E0B0F` | The one accent: links, buttons, Free    |
| `ink`     | `#302523` | Text, hairlines                         |
| `muted`   | `#796B64` | Second level text                       |
| `paper`   | `#FFF9F5` | Page background                         |
| `card`    | `#FFFDFB` | The calendar card, lifted off the page  |
| `cream`   | `#F4EAE0` | One band per page                       |
| `blush`   | `#F3D8D0` | Rare accent surface                     |
| `rose`    | `#DDA99D` | Underlines and hairlines, never text    |
| `neutral` | `#E9DED5` | Separators                              |

- **Headings** Jost, **body** Nunito Sans, the panel the same two. Both are self-hosted via
  `@fontsource` (no Google Fonts request, no layout shift, no third-party font CDN).
- Contrast, measured: ink on paper 14.2:1, muted on paper 4.9:1, red on paper 8.0:1. `muted` drops
  under 4.5 on cream, so body text there is ink.
- No em dashes and no en dashes anywhere in public copy, in the print files, or in the database
  rows the site renders.
- A very light SVG paper grain sits on the body: texture, not a gradient.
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
- Admin file uploads are capped at 25 MB and filenames are sanitised before hitting Storage.
- **No visitor address is stored.** The country in the panel is the two letter code the hosting
  network reports for the request (`x-vercel-ip-country`), read in `/api/track`; the device and
  browser are read from the request's own user agent. Both are decided on the server, so a
  browser cannot write in a country it is not in, and nothing that carries a person's identity
  is written to the database.

---

## Affiliate rules

- Every affiliate link points **directly at the store's product page**: no redirect domains,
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
2. Import the repo in Vercel. The framework is detected automatically.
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
