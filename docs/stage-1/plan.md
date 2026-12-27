# MellowInk Studio, Stage 1 plan

This is the design and planning document for the site as specified in the master brief.
Nothing in Stage 2 to 6 starts until you approve it.

Two previews are included in this folder:

- `home-desktop.png`
- `home-mobile.png`
- `product-page.png`

They are drawn from the same colours, type, spacing and real artwork files the built site
will use. The plates in the previews are the actual printable files that ship today, not
mockups.

---

## 1. Where the project actually stands

This studio site already exists and is live at `mellowink-studio.vercel.app`. It is not an
empty folder. It has seven finished printables with real PDF and PNG files, a working admin
panel in Dari, a Supabase database, and a deploy pipeline.

So this brief is treated as a third pass, not a start from zero: keep the artwork and the
admin that work, tighten the design system to the new palette and type, add the pages that
are missing, and clean the copy. Everything below says exactly what changes and what stays.

What already works:

- Seven free printables, each with a print file, a preview plate and its own page.
- A print pipeline (`scripts/build-printables.mjs`) that describes each sheet once in
  millimetres and renders both the PDF and the preview from that one description.
- Admin panel at `/admin`, Dari, right to left, editing the `images` table.
- Supabase database with row level security, email signups, and event tracking.
- Deployed on Vercel, connected to GitHub, `main` up to date.

What is missing, and what Stage 2 to 6 add:

- `/collections`, `/c/[slug]`, `/search`, and a real `/shop` page.
- The new palette and the body font swap.
- A dash cleanup across site copy, database copy and print files.
- Pin kit, uploads from the browser, storage warnings, CSV export, backup, stats dashboard.
- Redirect records, a custom 404, per product Open Graph and Pinterest tags.

---

## 2. Sitemap

| Route | Purpose | State |
| --- | --- | --- |
| `/` | Home, tear off calendar, three free pages, statement, signup | exists, restyle |
| `/freebies` | All free printables, one card each | exists, restyle |
| `/p/[slug]` | One printable or one wallpaper | exists, restyle and extend |
| `/collections` | Small set of collections, not a card wall | new |
| `/c/[slug]` | One collection and the pieces in it | new |
| `/shop` | Shop, with the honest state described in section 11 | new |
| `/picks` | Curated recommendations with notes | exists, needs real links |
| `/search` | Search titles, tags and collections | new |
| `/about` | Who draws this | exists, restyle |
| `/contact` | Write to the studio | exists |
| `/privacy` | Privacy, plain language | exists |
| `/license` | Personal use terms | exists |
| `/affiliate-disclosure` | How links earn | exists |
| 404 | Friendly, with three free pages to soften it | new design |
| `/admin` and children | Private studio | exists, extend |

Admin children: images, upload, collections, picks, subscribers, pin kit, stats, settings,
backup.

Old slugs are never broken. Every renamed or retired slug gets a row in `redirects`, and the
middleware answers with a 308 before the page renders.

---

## 3. Database

Existing tables stay, with additions. Everything is in one Supabase project, migrations in
`supabase/`.

`images`
: the catalogue. One row per printable or wallpaper.
: columns: `id`, `slug`, `title`, `description`, `alt_text`, `tags text[]`, `collection_id`,
  `type` (`free`, `paid`, `affiliate`), `button_url`, `price_label`, `preview_path`,
  `preview_small_path`, `download_path`, `is_published`, `position`, `study`,
  `pin_title`, `pin_caption`, `pin_hashtags text[]`, `pin_topics text[]`, `created_at`,
  `updated_at`.
: indexes: unique `slug`, `position`, `collection_id`, GIN on `tags`.
: new in Stage 2: the five `pin_*` columns.

`collections`
: `id`, `slug`, `title`, `description`, `cover_image_id`, `position`.

`picks`
: `id`, `slug`, `title`, `note`, `category`, `store`, `url`, `image_path`, `is_amazon`,
  `is_published`, `sort_order`.

`subscribers`
: `id`, `email` unique, `consent`, `source`, `created_at`, `unsubscribed_at`.

`events`
: `id`, `name` (`page_view`, `download`, `outbound_click`, `signup`), `path`, `slug`,
  `visitor_hash`, `session_hash`, `country`, `device`, `referrer`, `utm jsonb`, `created_at`.
: no raw IP is stored. `visitor_hash` is a salted daily hash.

`redirects`
: `from_path` unique, `to_path`, `status`, `created_at`.

`settings`
: `key` unique, `value jsonb`. Used for the site description, the Instagram handle, the
  salt for visitor hashes, and the storage warning threshold.

Row level security:

| Table | anon read | anon write | authenticated |
| --- | --- | --- | --- |
| `images` | published rows only | none | full |
| `collections` | all | none | full |
| `picks` | published rows only | none | full |
| `events` | none | insert only, fixed event names | read for stats |
| `subscribers` | none | insert only, consent must be true | read, export |
| `redirects`, `settings` | none | none | full |

Storage: one public bucket for previews and free files, one private bucket for paid
originals. The private bucket is never served without a signed URL. Today there are no paid
files, so the private bucket stays empty.

---

## 4. Technical plan

- Next.js 15 App Router, TypeScript strict, Tailwind v4 with design tokens in `globals.css`.
- Motion for the few animations that are allowed.
- Supabase for auth, database, storage and file metadata.
- `/admin` behind Supabase auth: public signup disabled, one allowed email, server side
  check on every action.
- Uploads go straight from the phone to Supabase storage with a signed URL, so a 10 MB
  photo never passes through a Vercel function. The browser makes a WebP preview with a
  canvas, and the original is stored without EXIF.
- Print files are built by `scripts/build-printables.mjs` and served from `public/files`.
  They are static, so downloads are fast and cost nothing.
- Design previews and plates are rendered by `scripts/preview`, which draws SVG and
  rasterises with sharp. No browser is needed, which also keeps the build light.
- Analytics: `/api/track` writes one row per event with the anon key and a narrow insert
  policy. Visitor hashes are salted and rotate daily.
- Backups: a button in admin that downloads JSON per table, plus CSV export for
  subscribers. No cron, no third party.
- Deployment: Vercel, one project, environment variables in the project settings, no keys
  in the repository, `.env.example` documents the four variables.

Fonts come from `@fontsource`, self hosted, latin subset, `font-display: swap`, preloaded for
the two faces used above the fold. No Google Fonts request, so no layout shift and no
third party.

---

## 5. Colour

| Token | Hex | Where it is used |
| --- | --- | --- |
| paper | `#FFF9F5` | page background, most surfaces |
| card | `#FFFDFB` | the calendar card, plates lifted off the page |
| cream | `#F4EAE0` | one band per page, the statement on home |
| blush | `#F3D8D0` | rare accent surface, signup slip |
| rose | `#DDA99D` | hairlines and underlines only, never text |
| red | `#9E0B0F` | primary button, free tags, the word Search |
| ink | `#302523` | all text |
| neutral | `#E9DED5` | hairlines and separators |
| muted | `#796B64` | second level text |

Measured contrast, so nothing has to be guessed later:

- ink on paper 14.22, ink on cream 12.51, ink on blush 10.99
- red on paper 8.02, red on cream 7.05
- paper on red 8.02 (button label)
- muted on paper 4.91, muted on cream 4.32, muted on neutral 3.87
- rose on paper 1.97, decorative only, never text

Rule that follows from the numbers: `muted` is fine for body text on paper, but on cream it
drops under 4.5. On cream, body text uses ink at 14 px or larger, or muted at 18 px or
larger.

If you approve this palette, the ink gets slightly warmer and softer than today
(`#302523` instead of `#151318`), and cream and blush get quieter. The red stays exactly
`#9E0B0F`.

---

## 6. Typography

- Headings, navigation, labels: Jost, weights 500 and 400.
- Body: Nunito Sans, weights 400 and 600.
- Admin only: Vazirmatn.

Scale, desktop to mobile:

| Role | Desktop | Mobile | Weight |
| --- | --- | --- | --- |
| Display | 66 | 36 | Jost 500 |
| H1 page | 56 | 30 | Jost 500 |
| H2 section | 26 | 20 | Jost 500 |
| Card title | 20 | 13.5 | Jost 500 |
| Body | 17.5 | 15 | Nunito 400 |
| Small | 13.5 | 11.5 | Nunito 400 |
| Label | 11, tracked 0.16em | 10 | Jost 500, uppercase |

Line height: headings 1.08, body 1.55. Tracking on uppercase labels only.

The body face changes from Zen Kaku Gothic New to Nunito Sans, which is warmer and was in
your brief. Headings stay Jost, which is what the print files already use, so the site and
the printables finally match.

---

## 7. Components

One file each, all server components unless they hold state.

- `SiteHeader`, `SiteFooter`, `MobileTabBar`
- `ArtPlate` (one printable, fixed 1:1.414), `PlateRow` (horizontal scroll on mobile)
- `Tag` (free, paid, new), `SectionHeader` (title left, quiet link right)
- `Button` (three variants: solid red, outline, text with underline)
- `TearOffCalendar`, `SleepingCat`, `SignupSlip`
- `Field`, `Notice`, `EmptyState`, `Stat`, `Sparkline`
- Admin: `UploadDrop`, `ImageRow`, `CollectionEditor`, `PinKit`, `SubscriberTable`,
  `StorageMeter`

Every one of these is already sketched in the previews, so the build is assembly, not
invention.

---

## 8. Motion

| Where | What | Length |
| --- | --- | --- |
| First visit | the cat draws itself once, stroke by stroke | 1100 ms |
| Idle | the cat breathes, 1 percent scale | 4800 ms loop |
| Calendar | paper tears away and reveals the download | 420 ms |
| Links, buttons | colour and underline only | 180 ms |
| Plates | 1.02 scale on hover, nothing on touch | 220 ms |
| Menu | height and opacity | 200 ms |

All of it is off when `prefers-reduced-motion` is set. Nothing blocks a download, and the
download link is in the page HTML before any animation runs.

---

## 9. Copy rules

- Short sentences. One idea per line.
- No em dashes, no en dashes, anywhere public, including print files and database copy.
- No exclamation marks. No marketing voice. No fake urgency.
- Product descriptions are one or two lines: what it is, what you get, what to do with it.
- Every recommendation in Picks has a note in the studio's own words.

---

## 10. The gap list, in order of work

1. Palette and type tokens, applied across every existing page.
2. Copy pass: remove every dash from `app`, `components`, `lib`, the database rows, and the
   printable sheets, then regenerate the files.
3. `/collections` and `/c/[slug]`, grouping the seven pieces into two or three honest
   collections (paper, screens).
4. `/search`.
5. `/shop` and its honest state.
6. Product page upgrade: bigger plate, facts table, related pieces, per page Open Graph.
7. Pin kit for every product, editable in admin, copy buttons.
8. Uploads from the phone straight to storage, with progress and retry.
9. Stats dashboard: visitors, views, downloads, outbound clicks, signups, daily chart,
   top ten, period filter, Kabul timezone.
10. Subscriber management, CSV export, backup.
11. Storage meter and the 80 percent warning.
12. Custom 404, redirect table, robots, sitemap, structured data.
13. Final pass on a real phone, and the honest test report.

---

## 11. Decisions I need from you

**Shop.** The brief lists a shop and a featured product, but you also told me everything is
free. Both can be true: the shop page can exist and say plainly that nothing is for sale
yet, and paid items can be added later without rebuilding anything. I need to know which
you want, because it decides whether `/shop` is a page or a redirect.

**Palette.** The previews use the softer ink `#302523` and the quieter cream from the brief.
Today's site uses a darker ink `#151318`. Say which you prefer and I will use it everywhere,
including the print files.

**Hosting.** This matters and I will not spend your money without an answer. Vercel's free
Hobby plan does not permit commercial use, and this is a commercial site. The options are
Vercel Pro at about 20 dollars a month, or moving to Cloudflare Pages on the free tier,
which does allow commercial use and keeps the same Supabase database. Both work. The
tradeoff is money against about half a day of migration.

**Domain.** Pinterest needs a real domain to claim the site. If you already own one, tell me
the name and I will connect it. If not, we can launch on the Vercel address and claim later.

---

## 12. What each stage will deliver

- Stage 2: the approved design built on a private repository, small commits, README and
  `.env.example`, running locally.
- Stage 3: database, row level security, auth, storage, server routes, tested.
- Stage 4: deployment, after you approve the hosting cost.
- Stage 5: domain, DNS, HTTPS, Pinterest claim, social previews checked.
- Stage 6: real device tests, and a report that says what passed, what failed, and what was
  not tested.
