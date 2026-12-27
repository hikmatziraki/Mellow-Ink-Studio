# MellowInk Studio

A mobile-first website for a small illustration studio: free line-art printables, a handful of
products, and a short list of honest recommendations. Most visitors arrive from Pinterest on a
phone, so every page is designed at 390 px first.

The mascot is a sleeping line-art cat. He draws himself in one ink stroke on first load, then
breathes. The hero is a tear-off calendar: swipe or tap the tab and today's page peels away to
reveal the free January 2027 printable.

```
Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Motion · Supabase (Postgres, Auth, Storage)
```

---

## Pages

| Route                    | What it does                                                              |
| ------------------------ | ------------------------------------------------------------------------- |
| `/`                      | Hero (cat + tear-off calendar), free downloads, featured product, signup   |
| `/freebies`              | Calendar pages and wallpapers, direct downloads, no email wall            |
| `/shop`                  | Products; **Buy** opens the shop's own checkout in a new tab              |
| `/picks`                 | Planners, frames, art supplies with a short personal note on each         |
| `/about`                 | The studio and the cat                                                    |
| `/privacy`               | What is collected, why, and how to have it deleted                        |
| `/affiliate-disclosure`  | Plain-language affiliate / Amazon Associate statement                     |
| `/admin`                 | Owner-only: sign in, add / edit / hide items, upload files, see counts     |

Data lives in five tables: `freebies`, `products`, `picks`, `subscribers`, `events`.

---

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your Supabase values
npm run dev                  # http://localhost:3000
```

The site renders without Supabase (seed content from `lib/content.ts`), so you can look at the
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
- The only things that move by themselves are the cat's first stroke and its breathing. Every
  other motion is a response to a tap, drag, or page change.
- `prefers-reduced-motion: reduce` removes the drawing, the breathing, the page peel and the
  card exits (transitions collapse to ~0 ms in `app/globals.css`).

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
