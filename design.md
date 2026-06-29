# Neocore — Design System

**Aesthetic:** rave 90s / acid graphics × modern lab. Straight lines, right angles, chamfers — punctuated by organic S-curves. Single typeface, single bichromie palette.

---

## Color tokens

Defined in `:root` in `globals.css`. Only use these — never hardcode hex values.

| Token | Value | Role |
|---|---|---|
| `--bg` | `#c3c3c8` | Page background (set at runtime by `applyScheme`) |
| `--primary` | `var(--purple)` | Accent color, selection bg, ruled lines (set at runtime) |
| `--accent` | `var(--primary)` | Alias — use for interactive accent |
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

Single typeface: **Onlysans** (self-hosted OTF, loaded via `next/font/local`). Four weights:

| Weight | File |
|---|---|
| 400 Regular | `OnlysansTRIAL-Regular.otf` |
| 500 Medium | `OnlysansTRIAL-Medium.otf` |
| 600–700 Bold | `OnlysansTRIAL-Bold.otf` |
| 800–900 Black | `OnlysansTRIAL-Black.otf` |

CSS variables: `--font-display` and `--font-body` (currently identical — the distinction is semantic).

### Type scale

#### Display — stroked, outlined titles

Applied via `.display` + a size modifier. These are **outlined** (filled with `--bg`, stroked with `--fg-strong` 1px). Never use solid fill on display text.

| Class | Size | Weight | Tracking | Usage |
|---|---|---|---|---|
| `.display.h-xl` | `clamp(58px, 9.4vw, 158px)` | 900 | -0.03em | Hero `h1` only |
| `.display.h-lg` | `clamp(42px, 5.6vw, 88px)` | 900 | -0.03em | Section `h2` (CoreADN, Archive, Contact, Manifeste blockquote) |

#### Section sub-headings — `h3`

Plain text, no stroke. Size and weight vary by context.

| Context | Selector | Size | Weight | Tracking | Color |
|---|---|---|---|---|---|
| Manifeste — Vision/Mission | `.manifeste-meta h3` | `clamp(26px, 2.2vw, 34px)` | 700 | -0.01em | `--accent` |
| CoreADN pillars | `.pillar h3` | `clamp(26px, 2.2vw, 34px)` | 700 | -0.01em | `--fg-strong` |
| Archive cards | `.project h3` | `clamp(19px, 1.6vw, 25px)` | 800 | -0.015em | `--fg-strong` |

Manifeste h3 and pillar h3 share identical sizing — they're the same structural tier. Archive h3 is a smaller tier (card context). The weight 800 on archive h3 compensates for the smaller size.

#### Body

| Class | Size | Weight | Usage |
|---|---|---|---|
| `.lede` | `clamp(15.5px, 1.2vw, 19px)` | 400 | Body paragraphs (max-width 56ch) |
| `.pillar p` | `17px` fixed | 400 | Pillar descriptions |
| `.meta-desc` | `clamp(15.5px, 1.2vw, 19px)` | 400 | Manifeste Vision/Mission descriptions |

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
| `--pad` | `clamp(48px, 5.2vw, 96px)` | Section horizontal padding |

Each section is a `.panel` (`min-height: 100svh`, padded, grid `align-content: center`). Content is wrapped in `.wrap`.

---

## Animation system

### Reveal — vertical slide

All revealable elements carry `.reveal`. The `.anim` class on `<body>` enables animations (added after first interaction). `.in` marks elements that have entered the viewport.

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
| **Opacity fade** | Non-blend elements: `.display`, `.visual`, `.ghost-link`, `.field`, `.news button`, `.f-logo`, `.manifeste-meta h3` | `opacity: 0 → 1` |
| **Color fade** | Blend-mode text: `.note`, `.lede`, `.meta-desc`, `.lbl`, `.idx`, `.pillar h3`, `.pillar p`, `.p-idx`, `.project h3`, `.p-line`, `.credits`, `.c-label`, `.c-value`, `news label`, `.news-msg` | `color: #000 → #fff` (under `difference`, #000 = invisible, #fff = full effect) |

`.manifeste-meta h3` uses **opacity fade** (not color fade) because it carries `color: var(--accent)` — blend-mode would invert the accent color against the WebGL background unpredictably.

### Stacking context — flat is load-bearing

The `#acid` canvas, `#splat` canvas, `.acid-veil`, and `.flow` all share the root stacking context (`z-index: auto`, ordered by DOM). This is what allows `mix-blend-mode: difference` on `.flow` text to composite against the canvases behind it.

**Never add** `isolation: isolate`, `will-change`, `transform`, or `z-index` to any wrapper div that contains blend-mode text. Only `.nav` has an explicit `z-index: 10` (above the canvases, acceptable because nav text is not blend-mode).

---

## Display text — outlined style

```css
.display {
  color: var(--bg);                    /* filled with background = invisible fill */
  -webkit-text-stroke: 1px var(--fg-strong);  /* stroke = visible outline */
}
```

The `.em` spans inside display text (italic accent phrases) use `color: var(--primary)` — this gives them accent-colored fill through the stroke outline. In light mode, the stroke is removed on `.em` so the fill reads clearly.

---

## Light / dark modes

Toggled via `data-mode="light"` or `data-mode="dark"` on `<body>`. Applied by `acide-app.js:applyScheme()`. Overrides `--fg`, `--fg-dim`, `--fg-strong`, `--hair`, and `--hair-dim`.

Default (no attribute): inherits `:root` values.

---

## Section structure

Every section follows this pattern:

```tsx
<section className="panel" id="…" data-prog="…" data-screen-label="…">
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

`data-prog` is the scroll progress value `[0, 1]` at which the camera rail reaches this section.

**Exception — Manifeste:** uses a `blockquote.display.h-lg` as the primary statement instead of an `h2`. The blockquote IS the section's content; the sub-headings (Vision, Mission) are `h3`.

---

## Parametric frame

`.frame-layer` elements receive an SVG path generated by `acide-app.js:framePath(w, h)`. Two S-curve coefficient sets (direct + mirror) produce identical organic corner shapes on all four corners. Scales with `K = min(300, w×0.30, h×0.42)`. Do not attempt to replicate in CSS — it must be JS-generated.

---

## What not to do

- Do not stroke display text with a different weight — 1px is the only correct value
- Do not use `opacity` or `transform` on wrappers containing blend-mode text
- Do not use `isolation: isolate` anywhere except `.edge-ind` (which explicitly opts out of blend-mode via `mix-blend-mode: normal`)
- Do not swap `--font-display` / `--font-body` for a different typeface — Onlysans is the sole typeface
- Do not use `text-transform: uppercase` on `h3` elements — uppercase is for labels (`.note`, `.lbl`), not headings
- Do not add a new size between `.h-lg` and the h3 tier — there is intentionally no `.h-md` in use
- Do not use filled text for section titles — only `.em` spans within `.display` use fill
