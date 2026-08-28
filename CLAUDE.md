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
- Three.js + `@sparkjsdev/spark`, imported lazily inside `useEffect` (client only)
- Raw CSS in a single `app/globals.css` — no component library, no CSS modules
- Onlysans OTF self-hosted via `@font-face` in `globals.css` (not `next/font`)

```bash
npm run dev
```

---

## Structure

```
app/
  layout.tsx              — html/body + shared chrome (canvases, nav, cursor, reveals)
  page.tsx                — home: the five scroll-linked sections
  globals.css             — the entire stylesheet
  favicon.ico             — 16/32/48, Next file convention
  icon.svg                — tab icon, NOX plate
  apple-icon.png          — 180×180, opaque background
  manifest.ts             — the webmanifest (MetadataRoute.Manifest)
  archive/
    page.tsx              — /archive index (server) → ArchiveIndex (client filters)
    [slug]/page.tsx       — /archive/[slug] project page (SSG via generateStaticParams)
  events/
    page.tsx              — /events — le relevé complet, groupé par année
components/
  AcidCanvas.tsx          — WebGL dot-grid mount + theme bootstrap + scroll progress
  SplatCanvas.tsx         — gaussian splat mount
  AcidVeil.tsx            — radial-gradient overlay
  Nav.tsx                 — fixed nav + mobile sheet
  EdgeIndicators.tsx      — Rotation / Scroll lab readouts
  AcidCursor.tsx          — custom SVG crosshair (pointer-fine only)
  ThemeToggle.tsx         — NOX / LUX bichromie switch
  Reveals.tsx             — scroll-reveal system, shared by every route
  sections/               — Hero, Manifeste, CoreADN, Archive, Events, Contact
  archive/                — ProjectCard, ArchiveIndex, MediaPlate
  events/                 — EventRow
lib/
  acide-engine.ts         — dot-grid GLSL engine
  splat-rail.ts           — splat camera rail
  projects.ts             — the project content model (single source of truth)
  events.ts               — the event content model (single source of truth)
public/
  assets/                 — Onlysans OTFs, SVG marks, PWA icons, archive/ images
  uploads/                — splat_web_balanced.sog
```

### Shared chrome lives in `layout.tsx`

`AcidCanvas`, `SplatCanvas`, `AcidVeil`, `Nav`, `EdgeIndicators`, `AcidCursor` and
`Reveals` are mounted once in the root layout so every route gets the same
background and instruments. Page files render only their own `<main className="flow">`.

**DOM order in the layout is load-bearing** — the canvases must come before
`{children}` so `mix-blend-mode: difference` text composites against them.

---

## Routes

| Route | Rendering | Notes |
|---|---|---|
| `/` | static | Hero · Manifeste · Core ADN · Archive · Events · Contact |
| `/archive` | static | Index + category filters (client component) |
| `/archive/[slug]` | SSG | One page per project in `lib/projects.ts` |
| `/events` | static | The full chronology, grouped by year |

**The section menu renders on the home page only.** On `/archive` and
`/archive/[slug]` `Nav` switches to `.nav--bare` (mark + theme toggle, no links, no
burger, no sheet) and `Breadcrumb` takes over orientation — scrolling a visitor back
to the home page to reach a section is disorienting from a subpage.

On the home page all six links (mark included) point at sections — `/#hero`,
`/#manifeste`, `/#adn`, `/#archive`, `/#events`, `/#contact` — so every one of them
scrolls. `/archive` and `/events` are reached from the "Voir l'archive complète" and
"Voir toutes les dates" links inside their own section, not from the nav.

They are plain `<a>`, not `next/link`: on the home page these are same-document
fragments the browser resolves natively via `scroll-behavior: smooth`. The leading
`/` matters because the nav renders on every route — a bare `#manifeste` would point
at nothing on `/archive`, where the link instead becomes a normal page load that
lands on the right section.

---

## Content model — `lib/projects.ts`

Single source of truth for the home Archive section, the `/archive` index, and every
project page. Adding a project to `PROJECTS` creates its page automatically
(`generateStaticParams`).

Three categories, from the client brief:

| id | label | note |
|---|---|---|
| `creation` | Création artistique | |
| `scenographie` | Scénographie | |
| `atelier` | Atelier | no project yet — the index shows an empty state |

Each project carries: `dates`, `venue`/`city`, `summary`, `description[]`,
`credits[]`, optional external `link`, `cover`, and `media[]`
(`photo` | `video` | `croquis`, plus `poster` for videos). `pressMailto(project)` builds the per-project
mailto that requests the dossier de presse / fiche technique / HD visuals.

**Open with the client:** exact dates are placeholders (`'2025'`), no project has an
external `link` yet, and there are no video or croquis assets — the types and UI
support all three, the data does not fill them in.

---

## Content model — `lib/events.ts`

Single source of truth for the home Events section and the `/events` page. Two arrays
of the same `EventEntry` shape:

- `EVENTS` — everything with a date. Written in any order; `sortedEvents()` reclasses.
- `LOOSE_EVENTS` — the early years, dates never recorded. Same shape with `start: ''`,
  so one type and one component cover both.

`start` / `end` are **partial ISO**: `'YYYY-MM-DD'`, `'YYYY-MM'`, `'YYYY'` or `''`.
The client's list leaves plenty of days and months at `00/00`, and inventing an exact
date would be worse than admitting the gap — `formatEventDate()` renders the missing
fields as `··` (`··.07.2023`, `··.··.2028`). A missing month or day sorts to the *end*
of its period (`sortKey()` pads with `12` / `31`) so a date still to be confirmed opens
its year instead of closing it.

`latestEvents(n)` feeds the home section. It is a plain descending slice, **not** a
filter on today's date: the site is statically exported, so `new Date()` would freeze
"today" at build time and the section would silently rot.

**Open with the client:**
- The source list carried internal notes ("photos à récupérer", "dossier de presse à
  récup", "exploitation enCORE par Machine Sauvage") — left out of the data, as they
  are production memos rather than public copy.
- `Sur la Celette` is spelled "Sur la Celettes" on the 2024 line of the source list and
  "Sur la Celette" on the 2027 one; normalised to the latter for both.
- No event links to a project page. `lib/events.ts` and `lib/projects.ts` are separate
  models with no join — several events (RE:SET, L'envers de la fête, Nuit des Bassins)
  correspond to an archived project and could be cross-linked later.

---

## Critical constraints

### 1. Flat stacking context

`#acid`, `#splat`, `.acid-veil` and `.flow` all sit in the root stacking context
(`z-index: auto`, ordered by DOM). Only `.nav` (10), `.nav-sheet` (9), `.edge-ind`
(40) and the cursor (99/100) are raised. Never add `isolation: isolate`,
`will-change`, `transform`, or `z-index` to a wrapper containing blend-mode text.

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

Imported inside `useEffect` in `AcidCanvas` / `SplatCanvas`. Both rails derive their
position from `scrollY / scrollHeight`, so they work on any page length — no
per-page configuration needed.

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
would miss a route change that lands mid-load). Any new route is a subpage unless
it is `/`.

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
- `.panel` is a full-screen section; `.panel.flush` drops `min-height` for the
  stacked blocks of a subpage. `.panel.flush.pp-top` additionally trims the top
  padding — it is the first panel after a breadcrumb, which already clears the nav.
- `Breadcrumb` sits *outside* the panel: `.panel` centres its content vertically, so
  a breadcrumb inside it would float mid-screen instead of sitting at the top.
- `ProjectCard` is shared by the home Archive section and the `/archive` index.

---

## What NOT to do

- Do not change the visual direction — `design.md` is the reference, not a starting point
- Do not use `opacity` or `transform` on any wrapper containing blend-mode text
- Do not add a blend-mode element without registering it in both `globals.css` blocks
- Do not reintroduce the Tweaks / dev panel or a `window.NEOCORE` config bridge
- Do not swap the `.sog` splat for `.spz`
- Do not translate the French copy
- Do not add comments explaining what code does — only for non-obvious constraints
- Do not introduce abstractions beyond what the feature requires
