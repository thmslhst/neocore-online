# Neocore — Design System

**Aesthetic:** rave 90s / acid graphics × modern lab. Straight lines, right angles, chamfers — punctuated by organic S-curves. Single typeface, single bichromie palette.

---

## Color tokens

Defined in `:root` in `globals.css`. Only use these — never hardcode hex values.

| Token | Value | Role |
|---|---|---|
| `--bg` | `#c3c3c8` | Page background (overwritten at runtime — dark `#0a0b0d` is the boot default) |
| `--primary` | `var(--purple)` | Accent color, selection bg, ruled lines (runtime: `#ffffff` dark / `#edeef2` light) |
| `--accent` | `var(--primary)` | Alias — use for interactive accent |
| `--hover` | `var(--primary)` | Hover / tap / selected colour (runtime: `--primary` dark / `--fg-strong` light). In light mode no element may get lighter on mouseover — `--primary` is lighter than the page there, so never use it for a hover state |
| `--fg` | `#2b2f35` | Default text |
| `--fg-dim` | `#4a5057` | Secondary text, labels |
| `--fg-strong` | `#101216` | High-contrast text, borders |
| `--hair` | `color-mix(fg 22%)` | Subtle borders, dividers |
| `--hair-dim` | `color-mix(fg 12%)` | Very faint separators |

Named palette (do not use directly in components — reference semantic tokens above):

| Token | Hex | |
|---|---|---|
| `--purple` | `#edeef2` | Default primary |
| `--french` | `#c3c3c8` | Default bg |
| `--lime` | `#edf68b` | Available for themes |
| `--orange` | `#F45111` | Available for themes |
| `--ink` | `#050506` | Selection text |
| `--slate` | `#3a4f58` | Available for themes |

---

## Typography

Single typeface: **Space Grotesk** (self-hosted variable TTF, `SpaceGrotesk-Variable.ttf`, declared with `@font-face` at the top of `globals.css`). Weight axis 300–700: the 800 / 900 weights still written in the stylesheet render at 700.

CSS variables: `--font-display` and `--font-body` (currently identical — the distinction is semantic).

### Type scale

#### Display titles

Applied via `.display` + a size modifier. Solid, no outline: white under `mix-blend-mode: difference`, like every other blend title, in both modes.

| Class | Size | Weight | Tracking | Usage |
|---|---|---|---|---|
| `.display.h-xl` | `clamp(58px, 9.4vw, 158px)` | 900 | -0.03em | Hero `h1` only |
| `.display.h-lg` | `clamp(42px, 5.6vw, 88px)` | 900 | -0.03em | Section `h2` (CoreADN, Archive, Events, Contact, Manifeste blockquote) and project-page `h1` |

`--display-maxw` caps display width at `50vw` on desktop, widening to `68vw` below
1180px and `100%` below 1080px. `.pp-title` narrows further (`min(100%, 16ch)`) so a
project title stacks rather than running the full measure.

#### Section sub-headings — `h3`

Plain text, no stroke. Size and weight vary by context.

| Context | Selector | Size | Weight | Tracking | Color |
|---|---|---|---|---|---|
| Stations — Manifeste, CoreADN | `.pillar h3` | `clamp(26px, 2.2vw, 34px)` | 700 | -0.01em | blend |
| Archive cards | `.project h3` | `clamp(19px, 1.6vw, 25px)` | 800 | -0.015em | `--fg-strong` |
| Prev/next project | `.pn-title` | `clamp(19px, 1.6vw, 25px)` | 800 | -0.015em | `--fg-strong` |

Manifeste (Vision, Mission) and Core ADN share the same `.pillar` station. Archive h3 is a smaller tier (card context). The weight 800 on archive h3 compensates for the smaller size.

#### Body

| Class | Size | Weight | Usage |
|---|---|---|---|
| `.lede` | `clamp(15.5px, 1.2vw, 19px)` | 400 | Body paragraphs (max-width 56ch) |
| `.pillar p` | `17px` fixed | 400 | Station descriptions |

#### Labels

| Class | Size | Weight | Tracking | Case | Usage |
|---|---|---|---|---|---|
| `.note` | `--label-size` (10.5–13px) | 400 | +0.30em | uppercase | Generic label — Archive note, Contact newsletter note |
| `.rule-head .lbl` | `--label-size` | 500 | +0.34em | uppercase | Section counter labels (Manifeste 01, Core ADN 02…) |
| `.rule-head .idx` | `--label-size` | 700 italic | +0.20em | — | Section number |
| `.news label` | `--label-size` | 500 | +0.34em | uppercase | Newsletter label |
| `.c-label` | `11px` | 500 | +0.26em | uppercase | Contact channel labels |
| `.c-value` | `clamp(22px, 2.2vw, 30px)` | 600 | — | — | Contact channel values |
| Nav links | `12px` | 500 | +0.26em | lowercase | Navigation |

`--label-size = clamp(10.5px, 0.78vw, 13px)`

---

## Layout tokens

| Token | Value | Usage |
|---|---|---|
| `--maxw` | `1460px` | Maximum content width |
| `--edge` | `clamp(14px, 1.6vw, 30px)` | Nav / edge instrument margin |
| `--pad` | `clamp(22px, 5.2vw, 96px)` | Section horizontal padding |
| `--display-maxw` | `50vw` | Max width of display titles |

Each section is a `.panel` (`min-height: 100svh`, padded, grid `align-content: center`). Content is wrapped in `.wrap`.

`.panel.flush` drops `min-height` and tightens the vertical padding — used for the
stacked blocks of a project page, where a full screen per block would be dead space.
The project page header keeps the plain `.panel` so the title still gets its full-screen moment.

---

## Animation system

### Reveal — vertical slide

All revealable elements carry `.reveal`. `components/Reveals.tsx` (mounted once in the
root layout) adds `.anim` to `<html>` to enable animations, and `.in` to elements that
have entered the viewport. It re-runs on route change and watches the DOM with a
`MutationObserver`, so client-rendered content — the archive category filters — reveals
correctly. `?still` in the URL freezes everything in its revealed state.

```
not-in: top: 14px
in:     top: 0
transition: top 0.8s cubic-bezier(.2,.65,.25,1)
```

Staggered delays: `.d1` (+0.1s), `.d2` (+0.2s), `.d3` (+0.3s).

### Two fade strategies — critical constraint

**Do not apply `opacity`, `transform`, or `filter` to any wrapper containing `mix-blend-mode: difference` text.** These CSS properties create a stacking context that isolates the element from the WebGL background, causing a white-flash bug on reveal.

| Strategy | Elements | Mechanism |
|---|---|---|
| **Opacity fade** | Non-blend elements: `.visual`, `.ghost-link`, `.field`, `.news button`, `.f-logo`, `.filter-chip` | `opacity: 0 → 1` |
| **Color fade** | Blend-mode text: `.display`, `.note`, `.lede`, `.lbl`, `.idx`, `.pillar h3`, `.pillar p`, `.p-idx`, `.project h3`, `.p-line`, `.credits`, `.c-label`, `.c-value`, `news label`, `.news-msg`, `.p-cat`, `.p-summary`, `.spec-k`, `.spec-v`, `.credit-role`, `.credit-name`, `.media-cap`, `.archive-empty`, `.pn-label`, `.pn-title`, `.crumbs a`, `.crumbs span`, `.ev-date`, `.ev-title`, `.ev-detail`, `.ev-place`, `.ev-tag` | `color: #000 → #fff` (under `difference`, #000 = invisible, #fff = full effect) |

**Adding a blend-mode element takes two edits in `globals.css`:** add it to the
`mix-blend-mode: difference` selector group, *and* to the `color: #000 !important`
group below it. Miss the second and the element pops in instead of fading.

### Stacking context — flat is load-bearing

The `#acid` canvas, `#splat` canvas, `.acid-veil`, and `.flow` all share the root stacking context (`z-index: auto`, ordered by DOM). This is what allows `mix-blend-mode: difference` on `.flow` text to composite against the canvases behind it.

**Never add** `isolation: isolate`, `will-change`, `transform`, `z-index`, or `position: sticky` / `fixed` to any wrapper div that contains blend-mode text — sticky and fixed always create a stacking context (a fixed or sticky *leaf* that carries the blend itself is fine). Only `.nav` has an explicit `z-index: 10` (above the canvases, acceptable because nav text is not blend-mode).

---

## Display text — blend

`.display` belongs to the blend group: no fill colour of its own, no `-webkit-text-stroke`,
`#fff` under `mix-blend-mode: difference` and revealed by `color: #000 → #fff`. The `.em`
spans inside it (accent phrases) differ by italic alone — they inherit the blend white,
since a child of a blended element cannot escape its parent's blend. The pinned Archive
title is no exception: it lives in `.pin-head`, a sticky layer that blends itself.

---

## Light / dark modes

Toggled via `data-mode="light"` or `data-mode="dark"` on `<body>`. The default (dark)
is applied by `AcidCanvas.tsx` on boot; `ThemeToggle.tsx` switches it and dispatches a
`neocore:theme` CustomEvent so the WebGL engine follows. Overrides `--fg`, `--fg-dim`,
`--fg-strong`, `--pewter`, `--hair`, and `--hair-dim`.

Default (no attribute): inherits `:root` values.

---

## Section structure

Every section follows this pattern:

```tsx
<section className="panel" id="…" data-screen-label="…">
  <div className="wrap">
    <p className="rule-head reveal">
      <span className="lbl">Section Name</span>
      <span className="idx">NN</span>
    </p>
    <h2 className="display h-lg">Section heading</h2>
    {/* content */}
  </div>
</section>
```

The `id` is what the camera rail keys on (`RAIL.keys` in `lib/splat-rail.ts`): the camera reaches a section's key when the section is centred.

**Narrative chapters — Manifeste, Core ADN:** the section head (`rule-head` + `.display`) stays pinned at the top of the screen while the stations pass beneath it, right to left, one at a time. The heading arrives alone: the first station only slides in as the visitor scrolls on. Each station (`.pillar`: index diamond, `h3`, text, at most 34rem wide) pauses on the reading line at the left edge of the content, with the next one showing at the right edge; a station brightens as it approaches the reading line and dims as it leaves (`opacity` from `.26` a slide away to `1`, following the scroll). The scan is framed to the right (`frame: 0.35`) so it sits beside the text. Under reduced motion, or when a station cannot fit under the head (phone in landscape), the chapter stacks vertically, one station per `80svh` (70 on phones). The whole frame blends as one sticky layer — see CLAUDE.md §4c.

Manifeste has two stations, Vision and Mission (`manifeste-1`, `manifeste-2`), numbered `01`, `02`; Core ADN has six (`adn-1` … `adn-6`). Every station has a camera key and a station link of its own: the camera stops on a different point of the site for each.

**Station links:** while a station is on the reading line, a 1px hairline leaves its index diamond horizontally, then runs straight to a registration cross (22px, plus a 6px ring) on the point of the scan the principle names, with its world coordinates in a 10.5px / +0.16em label beside it. White under `mix-blend-mode: difference`, like the blend text, and faded with `stroke-opacity` as the station leaves the reading line — never `opacity` on a wrapper. Desktop only (≥ 860px).

**Pinned variant — Archive:** `<section className="pin">` holds two sticky layers in one grid area while the section scrolls by `--pin`: `.pin-head` (the `rule-head` and `.display` title, blending as a whole, so they read exactly like every other section head) and `.pin-view` (the card track and the link, a stacking context with no blend-mode text — the plate captions are plain colour). Their vertical padding is tighter than `.panel` — the frame has a single screen to hold the heading, the card row and the link. See CLAUDE.md §4b for the mechanics.

**Exception — Manifeste:** its pinned head uses a `blockquote.display.h-lg` as the primary statement instead of an `h2`; the stations under it (Vision, Mission) unfold what it says. The former chapô was folded into their texts — there is no separate lede field any more.

---

## Chamfered corners — `--curve-echo`

The organic S-curve frame of the original prototype did **not** survive the migration;
there is no `.frame-layer` in the app. Its echo lives in the asymmetric border-radius
used on interactive surfaces — three corners rounded, one squared:

```css
--r: 22px;
border-radius: calc(var(--r) * var(--curve-echo)) calc(var(--r) * var(--curve-echo))
               var(--r) calc(var(--r) * var(--curve-echo));
```

Used by `.ghost-link` (`--r: 22px`), `.news .field` (`16px`), `.filter-chip` (`14px`).
Set `--curve-echo: 0` on `:root` to square off the three echoed corners globally.

---

## Archive pages

### Routes

`/archive` is the index (header, category filter rail, card grid). `/archive/[slug]` is
one page per project. Both consume `lib/projects.ts`.

### `ProjectCard` — shared card

Used by the home Archive section and the `/archive` index. Structure, top to bottom:

| Element | Class | Treatment |
|---|---|---|
| Lab-framed thumbnail | `.visual` + `.visual-thumb` | opacity fade |
| Category overline | `.p-cat` | label, +0.30em, blend |
| Title | `h3` | 800, blend |
| Year · venue · city | `.p-line` | 11px, +0.22em, hairline separators, blend |
| Teaser | `.p-summary` | 13.5px, 38ch, blend |
| Category tag | `.credits` | 12.5px italic uppercase, blend |

The category sits on its **own overline**, not inside `.p-line` — three metadata items
plus a category wrap badly in a three-column grid.

On the home page the card takes the `plate` variant (`.project.plate`): no `.p-meta`, no
`.frameno` — category (`.plate-cat`) in the top margin, title (`.plate-title`) in the
bottom margin, both aligned on the image's left edge, and the year (`.plate-year`)
set vertically in the right margin. These sit inside `.visual`, which fades on opacity,
so they are plain colour (`--fg-strong`), **not** blend-mode — which is also why the
blend selectors target `.p-meta h3` rather than `.project h3`.

The home cards run in a single row, `.archive-track`: three to a width on desktop, two
below 1080px, 84% on phones so the next card shows at the edge. With more cards than
fit, the section pins and the vertical scroll slides the row. They also pick up the
`margin-top` of the project page's `.plate` rule, through their own `plate` class —
it is the gap between the heading and the row.

### `.visual` — the lab frame

Hairline border, two registration crosses (`.cross.c-tr` / `.cross.c-bl`), and a frame
number (`.frameno`) bottom-right. Generic: archive cards and the project media plate
both use it and only override `aspect-ratio` (4/3 cards, 3/2 plate). On the plate the
frame also hosts the media counter (`002 / 004` in `.frameno`) and the prev/next
arrows, which fade in on hover for fine pointers and stay visible on touch.

### Filter rail

`.filter-chip` buttons carry their own colors (`--fg-dim` → `--fg-strong`) and are
**not** blend-mode — the active state needs a real border color (`--primary`) and a
count in accent. Below 700px the rail becomes a horizontal scroller that bleeds to the
viewport edge rather than stacking into three rows.

### Project page blocks

| Block | Class | Notes |
|---|---|---|
| Breadcrumb | `.crumbs` | outside the panel, at the top of `<main>` |
| Header | `.pp-head` + `.pp-title` | `rule-head` carries the category label + index |
| Spec table | `.spec` / `.spec-row` | 4 cols → 2 (≤1080) → 1 (≤700); hatch-ruled |
| Description + planche | `.pp-row` / `.pp-col` | side by side (1fr / 1.55fr — the planche leads), stacking ≤1080 |
| Media plate | `.plate` / `.media-item` | one plan on screen + `.plate-strip` thumbnails |
| Credits | `.credit-list` / `.credit-row` | role ↔ name, hatch-ruled |
| Actions | `.pp-actions` | external link + press mailto, both `.ghost-link` |
| Prev / next | `.pp-nav` / `.pn` | thumbnail + label + title; hatch rule on **top** |

`.pn` is a flex row: `.pn-prev` reads thumbnail → text, `.pn-next` mirrors it with
`row-reverse` so the thumbnail sits on the outer edge. Below 700px both revert to
`row` so the two links read the same way.

### Subpage chrome

Subpages drop the section menu entirely (`.nav--bare` = mark + theme toggle) and rely
on the breadcrumb. `.crumbs` items are blend-mode text, so the hover affordance is an
underline — `opacity` would isolate them from the WebGL background and `color` is
locked by the blend group's `!important`.

Breadcrumb type is the one label in the system that is **not** uppercase:
`clamp(9.5px, 0.66vw, 11.5px)` / +0.12em, weight 700 for the current page and 400 for
the clickable ancestors. Weight is the only hierarchy lever available here, colour
being locked by the blend group.

## Events

### Routes

The home `#events` section shows the six freshest entries; `/events` is the full
chronology. Both consume `lib/events.ts` and render the same `EventRow`.

### `.ev-row` — the relevé line

A three-column ledger line — date · intitulé · lieu — closed by the diagonal hatch,
the same divider the project spec table uses. It is deliberately *not* a link: no
event has a URL of its own.

| Element | Class | Treatment |
|---|---|---|
| Date readout | `.ev-date` | 11.5px, 700 italic, +0.12em, blend |
| Title | `.ev-title` | `clamp(16px, 1.3vw, 20px)` / 600 — the `.spec-v` / `.credit-name` tier, blend |
| Line-up or format | `.ev-detail` | 12.5px, blend |
| Venue · city | `.ev-place` | 11.5px, +0.16em, uppercase, right-aligned, blend |
| Partner | `.ev-tag` | 10.5px, 700 italic, `--accent`, blend |

`.ev-body` (title + detail) and `.ev-meta` (place + tag) are pure layout boxes. They
must never take a `mix-blend-mode` themselves: a non-normal blend mode creates a
stacking context, which would isolate their children from the WebGL background — the
same trap as `opacity` on a wrapper.

Missing days and months print as `··` rather than a made-up date. It reads as a lab
placeholder, which is exactly what it is.

Below 860px the place column drops under the title; below 700px the row is a single
stack, date first.

### Year headings

`.ev-year` is a plain `.rule-head` — year in `.lbl`, entry count in `.idx` — so the
chronology is punctuated with the same counter the sections use. `.ev-loose-head` is
its variant for the undated "en vrac" block, stacking a `.note` gloss under the rule.

---

### Diagonal hatch — the signature divider

```css
repeating-linear-gradient(-60deg, color-mix(in srgb, var(--fg) 34%, transparent) 0,
  color-mix(in srgb, var(--fg) 34%, transparent) 1px, transparent 1px, transparent 7px)
```

Declared once for `.spec-row, .credit-row, .ev-row, .pn`, plus `.channel` in the
contact block.
`background-size: 100% 9px`, positioned `left bottom` (`left top` on `.pn`). On hover
the stripes switch to solid `--hover`.

---

## What not to do

- Do not outline display text — it is solid blend text
- Do not use `opacity` or `transform` on wrappers containing blend-mode text
- Do not use `isolation: isolate` anywhere except `.edge-ind` (which explicitly opts out of blend-mode via `mix-blend-mode: normal`)
- Do not swap `--font-display` / `--font-body` for a different typeface — Space Grotesk is the sole typeface
- Do not use `text-transform: uppercase` on `h3` elements — uppercase is for labels (`.note`, `.lbl`), not headings
- Do not add a new size between `.h-lg` and the h3 tier — there is intentionally no `.h-md` in use
- Do not use filled text for section titles — only `.em` spans within `.display` use fill
- Do not put a blend-mode element inside a wrapper that fades with `opacity`
- Do not give `.filter-chip`, `.plate-thumb` or `.plate-arrow` blend-mode — their active
  state needs a real border color, and they fade with `opacity`
- Do not give `.ev-body` or `.ev-meta` a blend-mode — a blend-mode wrapper isolates its
  blend-mode children just as `opacity` does
- Do not scope `.visual` internals to `.project`; the media plate reuses them
