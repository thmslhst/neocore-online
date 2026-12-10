# CLAUDE.md — neocore-online

## Project overview

**Neocore** is a visual arts collective website. It presents the collective as a
"techno-archeological laboratory" — a space where technology, light, and digital
ruins are studied as artistic medium. The site is in French (`lang="fr"`). Do not
translate the copy.

The Next.js migration from the original plain-HTML "acide" prototype is **done**.
There is no `index.html`, `acide.css`, or Tweaks panel any more — this repo is the
Next.js app.

**`design.md` is the design system reference.** Read it before touching anything
visual. This file covers architecture; `design.md` covers tokens, type scale,
animation, and the blend-mode rules.

---

## Stack

- Next.js 15 (App Router) · React 18 · TypeScript strict
- Sanity v4 as the CMS, Studio embedded at `/studio` via `next-sanity`
- Three.js + `@sparkjsdev/spark`, imported lazily inside `useEffect` (client only)
- Raw CSS in a single `app/globals.css` — no component library, no CSS modules
- Space Grotesk variable TTF self-hosted via `@font-face` in `globals.css` (not `next/font`)

```bash
npm run dev
```

Copy `.env.example` to `.env.local` first — without `NEXT_PUBLIC_SANITY_PROJECT_ID`
and `NEXT_PUBLIC_SANITY_DATASET` nothing renders, `lib/sanity/env.ts` throws on
purpose rather than letting a build succeed against an empty dataset. Both are
public and survive the transfer of the Sanity project to the client's organisation.
`SANITY_API_WRITE_TOKEN` is local-only, used by `npm run seed`; never set it on Vercel.

---

## Structure

```
app/
  layout.tsx              — html/body only, plus generateMetadata / viewport
  globals.css             — the entire stylesheet
  favicon.ico             — 16/32/48, Next file convention
  icon.svg                — tab icon, NOX plate
  apple-icon.png          — 180×180, opaque background
  manifest.ts             — the webmanifest (MetadataRoute.Manifest), titles from Sanity
  (site)/                 — route group: every page that wears the shared chrome
    layout.tsx            — canvases, nav, cursor, reveals
    page.tsx              — home: the six scroll-linked sections
    archive/
      page.tsx            — /archive index (server) → ArchiveIndex (client filters)
      [slug]/page.tsx     — /archive/[slug] project page (generateStaticParams)
    events/
      page.tsx            — /events — le relevé complet, groupé par année
  studio/[[...tool]]/     — the embedded Studio: page.tsx + Studio.tsx ('use client')
components/
  AcidCanvas.tsx          — WebGL dot-grid mount + theme bootstrap
  SplatCanvas.tsx         — gaussian splat mount
  AcidVeil.tsx            — radial-gradient overlay
  Nav.tsx                 — fixed nav + mobile sheet
  Breadcrumb.tsx          — subpage orientation, sits above the first panel
  EdgeIndicators.tsx      — Rotation / Scroll lab readouts
  AcidCursor.tsx          — custom SVG crosshair (pointer-fine only)
  ThemeToggle.tsx         — NOX / LUX bichromie switch
  Reveals.tsx             — scroll-reveal system, shared by every route
  NarrativeTrack.tsx      — horizontal station track of a .narr chapter (Manifeste, Core ADN)
  sections/               — Hero, Manifeste, CoreADN, Archive, Events, Contact, EmText
  archive/                — ProjectCard, ArchiveIndex, MediaPlate, ArchiveTrack
  events/                 — EventRow
lib/
  acide-engine.ts         — dot-grid GLSL engine
  splat-rail.ts           — splat camera rail
  projects.ts             — project types + read helpers (no data)
  events.ts               — event types + date/sort helpers (no data)
  image.ts                — Sanity image URLs — imgSrc / imgSrcSet
  metadata.ts             — pageMetadata(), SITE_NAME
  sanity/
    env.ts                — projectId / dataset / apiVersion, throws when unset
    client.ts             — the fetch wrapper and the caching rules
    queries.ts            — GROQ + the shapes the pages read, and their fallbacks
sanity/
  schemas/                — project, event, home, page, settings, emphasis
  structure.ts            — the Studio's « Contenu » list
sanity.config.ts          — Studio config: basePath /studio, singleton guards
sanity.cli.ts             — CLI config (project id), for dataset commands
scripts/
  seed.ts                 — one-off import of the frozen content into Sanity
  legacy-content.ts       — the frozen PROJECTS / EVENTS arrays, seed-only
public/
  assets/                 — Space Grotesk TTF, SVG marks, PWA icons, archive/ images
  uploads/                — splat_web_balanced.sog
```

### Shared chrome lives in `app/(site)/layout.tsx`

`AcidCanvas`, `SplatCanvas`, `AcidVeil`, `Nav`, `EdgeIndicators`, `AcidCursor` and
`Reveals` are mounted once in the `(site)` layout so every page of the site gets the
same background and instruments. Page files render only their own
`<main className="flow">`.

**The `(site)` route group exists for `/studio`.** The Studio is a full application of
its own; served under the canvases, the difference blend and the custom cursor it is
unusable. Only pages inside `(site)` wear the chrome, and `app/layout.tsx` keeps
nothing but `<html lang="fr">` / `<body>`, `generateMetadata` and `viewport` — so
`/studio` inherits the document and none of the instruments. A new *site* page goes
inside `(site)`; the group adds no URL segment.

**DOM order in the `(site)` layout is load-bearing** — the canvases must come before
`{children}` so `mix-blend-mode: difference` text composites against them.

---

## Routes

| Route | Rendering | Notes |
|---|---|---|
| `/` | prerendered, revalidated 60 s | Hero · Manifeste · Core ADN · Archive · Events · Contact |
| `/archive` | prerendered, revalidated 60 s | Index + category filters (client component) |
| `/archive/[slug]` | one page per project | `generateStaticParams` reads Sanity; `dynamicParams` is left on, so a project added between two builds is rendered on demand instead of 404ing |
| `/events` | prerendered, revalidated 60 s | The full chronology, grouped by year |
| `/studio` | client, `force-static` shell | The embedded Sanity Studio. Outside `(site)`, so no chrome |

**The section menu renders on the home page only.** On every other site route `Nav`
switches to `.nav--bare` (mark + theme toggle, no links, no burger, no sheet) and
`Breadcrumb` takes over orientation — scrolling a visitor back to the home page to
reach a section is disorienting from a subpage.

On the home page all six links (mark included) point at sections — `/#hero`,
`/#manifeste`, `/#adn`, `/#archive`, `/#events`, `/#contact` — so every one of them
scrolls. `/archive` and `/events` are reached from the "Voir l'archive complète" and
"Voir toutes les dates" links inside their own section, not from the nav.

They are plain `<a>`, not `next/link`: on the home page these are same-document
fragments the browser resolves natively via `scroll-behavior: smooth`. The leading
`/` matters because the nav renders on every site route — a bare `#manifeste` would point
at nothing on `/archive`, where the link instead becomes a normal page load that
lands on the right section.

---

## Sanity — where the content actually lives

The site is built for handover: everything the client can be expected to change is a
document, and nothing they can change may take the site down. The Studio is embedded
at `/studio` — same deploy, same domain, no separate hosting to hand over.

### The documents

| type | in the Studio | read by |
|---|---|---|
| `project` | Projets | `getProjects()` — home Archive, `/archive`, `/archive/[slug]` |
| `event` | Dates | `getEvents()` — home Events, `/events` |
| `home` | Page d'accueil *(singleton)* | `getHome()` — every label, heading, pillar, channel |
| `archivePage` / `eventsPage` | Page Archive / Page Events *(singletons)* | `getPage()` — heading + lede, which doubles as the page's meta description |
| `settings` | Réglages du site *(singleton)* | `getSettings()` — home title, site description, share image |

The four singletons are listed in `sanity/structure.ts` as documents opened directly
rather than as one-item lists, and `sanity.config.ts` strips `duplicate`, `delete` and
`unpublish` from their action menu — a second `home` document would be invisible
(`*[_type == "home"][0]`) and impossible to diagnose.

Headings that put a fragment in accent are an `emphasis` object — `before` / `em` /
`after` — rather than a rich-text editor for two words. `EmText` re-inserts the joining
spaces at render, so an editor pasting a value without a trailing space still gets the
right result.

The `/events` lede carries a `{total}` token replaced at render: the number of dates
cannot be typed in the Studio without going stale at the next entry.

### Fetching and caching — `lib/sanity/client.ts`

Two rules that are easy to undo by accident:

- **`useCdn: false`.** Sanity's CDN is eventually consistent and keeps serving the
  previous version for tens of seconds after a publish. Next is already the caching
  layer here; keeping the CDN in front of it buys nothing and makes the freshness
  window unpredictable.
- **`revalidate` is carried on the queries, not on a route-level `export const
  revalidate`.** `next-sanity` sets `cache: 'force-cache'` by default, which would win
  over the route setting — the page would regenerate without ever re-querying Sanity.
  Set on the request it covers both, Next aligning the route on its shortest query.
  `REVALIDATE` is 60 s in production; in development it drops to `0`, waiting sixty
  seconds to see a correction while typing in the Studio being untenable.

Every read goes through `sanityFetch()`. A new query belongs in `lib/sanity/queries.ts`
with the others, not inline in a page.

### Missing documents

`getSettings()` and `getPage()` merge over a fallback (`SETTINGS_FALLBACK`,
`PAGE_FALLBACK`) and drop empty fields, because the root layout reads the settings on
*every* route — a deleted document or a cleared field must not take the whole site
down. `getHome()` deliberately does the opposite and throws: the home page is nothing
but its content, and a silent fallback would ship a placeholder site.

### SEO metadata is editable

`settings` holds the home title, the site description and the share image.
`app/layout.tsx` reads it in `generateMetadata` and sets the `%s — Neocore` title
template; `/archive`, `/events` and `/archive/[slug]` call `pageMetadata()` with their
own title and lede; `app/manifest.ts` reads it too, so the installed PWA name follows.
`SITE_NAME` stays in `lib/metadata.ts` — two sources for a brand name that does not
change would eventually diverge. Note that Next *replaces* an inherited `openGraph`
object instead of merging it, which is why `pageMetadata()` rebuilds it whole.

### Seeding — `scripts/seed.ts`

```bash
npm run seed -- settings
```

The one-off import of the frozen content in `scripts/legacy-content.ts` (the original
TypeScript arrays, kept for the seed alone — the site never imports them). Documents
have deterministic `_id`s, so it is idempotent in the sense that it never duplicates —
but `createOrReplace` **overwrites**, and running it with no arguments replays every
step. Always name the step you mean (`projects`, `events`, `home`, `pages`,
`settings`); a bare `npm run seed` wipes whatever the client has since edited in the
Studio. It needs `SANITY_API_WRITE_TOKEN` in `.env.local`.

### Datasets — `production` and `development`

`production` holds only real content. Local work and Vercel *Preview* deployments
point at `development` (`NEXT_PUBLIC_SANITY_DATASET`), a copy of production plus
test projects; Vercel *Production* stays on `production`. The code never branches
on the dataset — only the env does.

```bash
npm run seed -- fixtures
npm run seed -- fixtures-clear
```

`fixtures` writes nine fake projects (`_id: fixture-*`, `order` from 1000, so they
follow the real ones) reusing the dataset's existing images; `fixtures-clear` deletes
them. Both refuse to run against `production` — every project there becomes a public
page through `generateStaticParams`. Neither is part of the default `npm run seed`.

To refresh `development` from production (`sanity.cli.ts` carries the project id,
the CLI needs `npx sanity login` once):

```bash
npx sanity dataset copy production development --skip-history
```

On the free plan, where `copy` is unavailable, `dataset export production` then
`dataset import <file> development --replace`.

---

## Content model — `lib/projects.ts`

Types and read helpers only; **the data lives in Sanity** and reaches the pages
through `getProjects()`. Publishing a project in the Studio creates its page — the
slug is the URL, which is why the schema warns against editing it once online.

Reading order is the `order` field (ascending), not the array position: it drives the
`/archive` listing *and* `neighbours()`, so the Précédent / Suivant links follow the
same sequence. Seeded values are spaced by ten, leaving room to insert.

Three categories, from the client brief. They stay hard-coded here — they are
structural, not editorial, and they type `CategoryId`; the schema presents them as a
closed radio list, so no unknown id can reach `categoryOf()`:

| id | label | note |
|---|---|---|
| `creation` | Création artistique | |
| `scenographie` | Scénographie | |
| `atelier` | Atelier | no project yet — the index shows an empty state |

Each project carries: `dates`, `venue`/`city`, `summary`, `description[]`,
`credits[]`, optional external `link`, `cover`, and `media[]`
(`photo` | `video` | `croquis`, plus `poster` for videos). `pressMailto(project)` builds the per-project
mailto that requests the dossier de presse / fiche technique / HD visuals.

Images come back from GROQ as asset URLs (`cover.asset->url`), never as raw refs —
`lib/image.ts` only appends CDN parameters, so a query that forgets the `->url`
projection breaks every `<img>` on the page.

**Open with the client:** the seeded dates are placeholders (`'2025'`), no project has
an external `link`, and there are no video or croquis assets — schema, types and UI
support all three, the content does not fill them in.

---

## Content model — `lib/events.ts`

Types, formatting and sorting only; **the data lives in Sanity** and reaches the pages
through `getEvents()`, which returns the entries split in two:

- `dated` — everything with a year.
- `loose` — the early years, dates never recorded (`undated` ticked in the Studio,
  which hides the date fields). Same shape with `start: ''`, so one type and one
  component cover both; `/events` groups them under « En vrac » at the end.

`start` / `end` are **partial ISO** in the app — `'YYYY-MM-DD'`, `'YYYY-MM'`, `'YYYY'`
or `''` — but three separate `year` / `month` / `day` strings in Sanity, because a date
picker cannot express a missing month. `toPartialISO()` recomposes them in cascade: a
day without a month must be dropped, or `2025-04` would read the day as a month.

The client's list leaves plenty of days and months at `00/00`, and inventing an exact
date would be worse than admitting the gap — `formatEventDate()` renders the missing
fields as `··` (`··.07.2023`, `··.··.2028`). A missing month or day sorts to the *end*
of its period (`sortKey()` pads with `12` / `31`) so a date still to be confirmed opens
its year instead of closing it. That padding rule has no GROQ equivalent, which is why
`sortEvents()` orders in JS and the query does not `order by`.

`latestEvents(events, n)` feeds the home section. It is a plain descending slice,
**not** a filter on today's date: the pages are prerendered, so `new Date()` would
freeze "today" at build time and the section would silently rot.

**Open with the client:**
- The source list carried internal notes ("photos à récupérer", "dossier de presse à
  récup", "exploitation enCORE par Machine Sauvage") — left out of the data, as they
  are production memos rather than public copy.
- `Sur la Celette` is spelled "Sur la Celettes" on the 2024 line of the source list and
  "Sur la Celette" on the 2027 one; normalised to the latter for both.
- No event links to a project page. `event` and `project` are separate document types
  with no reference between them — several events (RE:SET, L'envers de la fête, Nuit
  des Bassins) correspond to an archived project and could be cross-linked later.

---

## Critical constraints

### 1. Flat stacking context

`#acid`, `#splat`, `.acid-veil` and `.flow` all sit in the root stacking context
(`z-index: auto`, ordered by DOM). Only `.nav` (10), `.nav-sheet` (9), `.edge-ind`
(40) and the cursor (99/100) are raised. Never add `isolation: isolate`,
`will-change`, `transform`, `z-index`, or `position: sticky` / `fixed` to a wrapper
containing blend-mode text — sticky and fixed always create a stacking context.

### 2. Reveal animations must not isolate blend text

`opacity` / `transform` / `filter` on a wrapper around `mix-blend-mode: difference`
text creates a stacking context and causes a white-flash bug. The reveal system
therefore uses two strategies — `top: 14px → 0` for movement, `color: #000 → #fff`
for blend text, `opacity` only for non-blend elements. See `design.md` for the
element lists; **any new blend-mode element must be registered in both CSS blocks**
in `globals.css` (the `mix-blend-mode` group and the `color: #000` group).

### 3. `Reveals.tsx` must survive route and state changes

It re-runs on `usePathname()` change and watches `document.body` with a
`MutationObserver` so client-rendered content (the archive filters) reveals
correctly. The observer calls `check()` directly rather than the rAF-throttled
scroll path — rAF is suspended in background tabs and cards would stay hidden.

### 4. Three.js / Spark are client-only

Imported inside `useEffect` in `AcidCanvas` / `SplatCanvas`. The splat rail is a list
of camera keys (`RAIL.keys` in `lib/splat-rail.ts`), **each anchored to an element
`id`** — a section, or a station: Manifeste's two (`manifeste-1`, `manifeste-2`) and
Core ADN's six (`adn-1` … `adn-6`). A key is
reached when its element is centred in the viewport, or when its top (`anchor:
'start'`) / bottom (`anchor: 'end'`) meets the viewport edge: the pinned archive has
a key at each end, so the camera dollies while the cards slide, and `manifeste` has
a `start` key, the establishing shot while its heading is alone on screen. A station on a narrative track never moves vertically, so it carries
its own scroll position in `data-pin-y` (written by `NarrativeTrack`), which the rail
reads instead of measuring. The anchors
are measured from the DOM (re-measured on resize and whenever `body` changes size), so
a section growing or shrinking never desynchronises the camera from the content.
Adding, renaming or reordering a home section means editing `RAIL.keys` to match; a
missing id (five pillars in the Studio instead of six) is skipped.

Each key also carries the scan's `opacity` and a `scatter` amount: the same shader
block as the cursor lens disperses every splat along its own random direction and
shrinks it to a point. It runs once on arrival (`INTRO_MS`, skipped under reduced
motion) so the scan condenses out of the grid, and follows the rail so it dissolves
back into it at Contact. `frame` places the subject left or right of centre (−1 … 1)
by offsetting the view window rather than turning the camera — it is how a station
keeps the scan beside its text instead of under it — and is ignored below 860px,
where the text spans the line. A station key's `mark` is the point of the scan its
principle points at: each frame the rail projects it and redraws, in
`svg#station-links` (rendered empty at the end of the home `<main>`), a hairline from the station's
`.p-idx` to a registration cross on that point, at full strength while the station
is read (scroll position within 0.4 screen of its key) and fading out either side. The SVG is `position: fixed` and carries its
own `mix-blend-mode` — a fixed *leaf* that blends itself composites correctly, unlike
a fixed wrapper around blend text — and is hidden below 860px. The rail also writes
the camera's real azimuth around the site into the « Rotation » edge readout
(`#ei-rot`); `EdgeIndicators` only writes its scroll-based value there while no
`#splat[data-active="on"]` exists (subpages, or a scan that failed to load). The key
coordinates are world space — the comment above
`RAIL` gives the landmarks (the two pithead frames, the ground, the site's extent).
`?railp=0.5` locks the rail for framing, `window.__rail` exposes it (`lock`,
`renderAt`, `set`).
The dot grid does not follow the scroll: it is pinned
to the viewport, centred, and runs edge to edge, faint enough to read as texture.

### 4b. Pinned chapters — `.pin` / `.pin-head` / `.pin-view`

A pinned home section is `<section class="pin">` around two sticky layers stacked in
the same grid area, so they share one height and stick and release together:

- `.panel.pin-head` holds the section head (`rule-head` + `.display`) and carries
  `mix-blend-mode: difference` **itself** — a sticky leaf that blends as a whole,
  like `svg#station-links`. Its text stays in the normal blend groups, so the
  heading looks and reveals exactly like every other section's.
- `.panel.pin-view` holds the body (`.pin-body`: the card track and the link).
  Sticky creates a stacking context, so **no blend-mode text may sit inside a
  `.pin-view`** — which is what lets the track use `transform`. It sits above the
  head, so it is `pointer-events: none` outside `.pin-body`.

The two share `.pin`'s rows through `subgrid`: row 1 is sized by the head, row 2 by
the body, row 3 is the `::after` spacer of height `--pin` (not padding — a sticky
element only travels inside its parent's content box). A subgridded panel loses its
`min-height`, so `.pin` holds the screen (`min-height: calc(100svh + --pin)`) and
centres its rows; `--pin-top` sticks both layers at that same centring offset.
`ArchiveTrack` is the only pin so far: it sets `--pin` to the track's overflow and
`--pin-top`, caps the card size (`--card-max`) so the frame fits one screen, and falls
back to native horizontal scroll when the frame cannot fit or under
`prefers-reduced-motion` (where neither layer is sticky). With three projects
nothing overflows and nothing pins.

### 4c. Narrative chapters — `.narr` / `.narr-frame` / `NarrativeTrack`

Manifeste and Core ADN read as a sequence of stations passing one at a time under a
heading that stays put. `<section class="narr">` grows by `--pin`; inside it a single
sticky `.narr-frame` (one screen tall) holds the head (`.narr-head`: `rule-head` +
`.display`) on top and `NarrativeTrack` below it. Scrolling slides the track
sideways: each station is a slide of `100% - --peek` wide, so the next one shows at
the right edge, and the track holds still on each station for a moment (`DWELL`)
before moving on. The first stop is empty — the track starts off-screen to the
right, so the heading arrives alone and the first station only slides in once the
section is pinned and the visitor scrolls on. Every leg of the track (the entrance
included) covers its distance at the same scroll rate, and each station's opacity is
set from its distance to the reading line (`.26` a slide away, `1` on it) — both
follow the scroll, nothing is timed.

Unlike `.pin`, there is **one** layer, and it carries `mix-blend-mode: difference`
itself — a sticky leaf that blends as a whole. Everything inside it composites in
that group first, which is why, **inside `.narr-frame` only**, the track may take a
`transform` and the stations an `opacity`. Nothing that must not blend may go in it.

`NarrativeTrack` sets `data-mode` on the section: `pinned`, or `stack` (stations
piled vertically, one per `80svh`) under `prefers-reduced-motion` or when the
tallest station does not fit under the head. The CSS default is the pinned layout,
so the first paint already has the right shape. A station's scroll length is its
slide width, but never less than `0.75` screen — on a phone a slide is barely a
thumb's flick. A pinned station gets `.in` straight away: the slide is its entrance,
and the reveal's colour fade, started mid-screen, would make it pop in.

### 5. The splat file

Use `public/uploads/splat_web_balanced.sog`. Never swap in a `.spz` — SPZ v4 is not
supported by web renderers.

### 6. The icons carry their own background

`favicon.ico`, `icon.svg` and `apple-icon.png` sit in `app/` — Next's metadata file
convention picks them up and emits the `<link>` tags, so nothing is declared in
`layout.tsx`. All of them are generated from `public/assets/neocore-mark.svg` on an
opaque `#0a0b0d` plate, in white: the mark alone is black-on-transparent, and iOS
composites a transparent `apple-touch-icon` onto black, which would render it
invisible on the home screen. Same reason the SVG is not left at `currentColor` —
a favicon has no page to inherit a colour from.

`app/manifest.ts` points at `public/assets/icon-{192,512}.png` (`any`) and
`icon-maskable-512.png` (`maskable`). The maskable variant frames the mark smaller
because Android crops to the inner 80 % circle; do not serve one file for both
purposes. Regenerate the whole set together — a mismatch between the tab icon and
the installed icon is the usual failure here.

### 7. The splat belongs to the home page only

Subpages (`/archive`, `/archive/[slug]`, and anything added later) render the dot
grid alone. `SplatCanvas` stays mounted on every route — unmounting it would strand
the rail's rAF loop and window listeners — but it sets `data-active="off"`, which
hides `#splat` in CSS and makes `splat-rail` skip the frame (the rail reads the
attribute each frame rather than listening for an event: its init is async and
would miss a route change that lands mid-load). Any new route inside `(site)` is a
subpage unless it is `/`.

---

## Reusable pieces

- `.visual` — the "lab frame" (hairline border, registration crosses, frame number).
  Shared by archive cards and the project media plate. `.project .visual` and
  `.media-item .visual` only override `aspect-ratio`.
- `MediaPlate` is a client component: it shows one media at a time inside the lab frame
  and adds a thumbnail strip, prev/next arrows and a `002 / 004` counter as soon as a
  project has more than one. Photos, videos (`poster` + `controls`) and croquis all go
  through the same stage; the `<video>` is keyed on `src` so switching plans stops
  playback.
- The diagonal hatch rule (`repeating-linear-gradient(-60deg, …)`) is the signature
  divider — used by `.channel`, `.spec-row`, `.credit-row`, `.ev-row`, `.pn`.
- `EventRow` is shared by the home Events section and the `/events` page. `.ev-body`
  and `.ev-meta` are pure layout boxes: the blend text (`.ev-date`, `.ev-title`,
  `.ev-detail`, `.ev-place`, `.ev-tag`) must stay a leaf of the root stacking context,
  so neither wrapper may take a `mix-blend-mode` of its own.
- `.pillar` is the station of a narrative chapter — `.p-idx` diamond, `h3`, `p` —
  used by Core ADN and by Manifeste (Vision, Mission). Both carry a station link.
- `.panel` is a full-screen section; `.panel.flush` drops `min-height` for the
  stacked blocks of a subpage. `.panel.flush.pp-top` additionally trims the top
  padding — it is the first panel after a breadcrumb, which already clears the nav.
- `Breadcrumb` sits *outside* the panel: `.panel` centres its content vertically, so
  a breadcrumb inside it would float mid-screen instead of sitting at the top.
- `ProjectCard` is shared by the home Archive section and the `/archive` index. On
  the home page the cards sit in `ArchiveTrack`, one row scrolled horizontally while
  the section is pinned; `/archive` keeps the `.archive-grid`.
- `EmText` renders an `emphasis` object (`before` / `em` / `after`) and owns the joining
  spaces — every heading that comes from the CMS goes through it.

---

## What NOT to do

- Do not change the visual direction — `design.md` is the reference, not a starting point
- Do not use `opacity` or `transform` on any wrapper containing blend-mode text
- Do not add a blend-mode element without registering it in both `globals.css` blocks
- Do not reintroduce the Tweaks / dev panel or a `window.NEOCORE` config bridge
- Do not swap the `.sog` splat for `.spz`
- Do not add `export const revalidate` to a route, or turn `useCdn` back on — the
  freshness window belongs to the queries
- Do not run `npm run seed` without naming a step — it overwrites the client's edits
- Do not put a site page outside `(site)`, or move the chrome back into the root
  layout — `/studio` depends on being served without it
- Do not hard-code copy that already exists as a Sanity field
- Do not translate the French copy
- Do not add comments explaining what code does — only for non-obvious constraints
- Do not introduce abstractions beyond what the feature requires
