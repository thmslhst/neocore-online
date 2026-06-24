# CLAUDE.md — neocore-online

## Project overview

**neocore** is a visual arts collective website. It presents the collective as a "techno-archeological laboratory" — a space where technology, light, and digital ruins are studied as artistic medium. The site is in French.

The project has two historical versions:

| File | Status | Notes |
|------|--------|-------|
| `index.html` | **DISCARD** | First version — different DA, Google Fonts, old engine |
| `index acide.html` | **CANONICAL** | The version we keep — this is the reference for the Next.js rewrite |

The goal is to migrate the "acide" version into a clean **Next.js** project, removing the Tweaks dev panel and all dev scaffolding, keeping all visual features exactly as-is.

---

## Design direction — "acide"

The DA is **rave 90s / acid graphics × modern lab**. Key principles:

- Straight lines, right angles, chamfers — punctuated by **organic S-curves** (the parametric frame shape generated in JS)
- **mix-blend-mode: difference** on body copy for automatic contrast against the moving WebGL background — this is load-bearing, do not break it
- Fixed WebGL layers behind all content: the stacking context is flat (everything `z-index: auto`, ordered by DOM) specifically so blend modes work across layers
- Typography: **Onlysans** (self-hosted OTF in `assets/`) — the sole typeface, different weights only
- Displays are **outlined/stroked** (`-webkit-text-stroke`, `color: var(--bg)`) — never filled
- Labels use extreme tracking (`letter-spacing: .3em+`)
- Color scheme: single bichromie, grey-light/grey (`--primary: #edeef2`, `--bg: #c3c3c8`) — applied in `acide-app.js:applyScheme()`

### Color tokens (acide.css `:root`)

```
--lime:    #edf68b
--orange:  #F45111
--purple:  #edeef2
--slate:   #3a4f58
--napa:    #afa692
--pewter:  #9faba1
--french:  #c3c3c8
--ink:     #050506
--bg:      #c3c3c8      (set at runtime via applyScheme)
--fg:      #2b2f35
--fg-dim:  #4a5057
--fg-strong:#101216
--primary: var(--purple) (set at runtime)
--accent:  var(--primary)
```

### Layout tokens

```
--maxw:   1460px
--edge:   clamp(14px, 1.6vw, 30px)   — nav/instrument margin
--pad:    clamp(48px, 5.2vw, 96px)   — content padding
--label-size: clamp(10.5px, 0.78vw, 13px)
```

---

## Current file inventory

### Keep (migrate to Next.js)

| File | Purpose |
|------|---------|
| `acide.css` | Main stylesheet — all design tokens, layout, components |
| `acide-engine.js` | Three.js WebGL dot-grid background with mouse-lens distortion |
| `acide-app.js` | Boot: inits engine, SVG frame generation, bichromie, scroll reveals, newsletter, custom cursor |
| `splat-rail.js` | Gaussian splat 3D scan on scroll-driven camera rail (Three.js + Spark) |
| `image-slot.js` | Web component for drag-drop image placeholders (used by archive project cards) |
| `assets/` | Onlysans OTF fonts (Regular/Medium/Bold/Black) + `neocore-mark.svg` + `neocore-logo.svg` |
| `uploads/splat_web_balanced.sog` | The gaussian splat 3D scan file |

### Discard

| File | Why |
|------|-----|
| `index.html` | Old v1 — different visual direction |
| `styles.css` | Old v1 CSS |
| `app.js` | Old v1 app JS |
| `engine.js` | Old v1 WebGL engine |
| `cursor.js` | Old v1 cursor (cursor is now inline in acide-app.js) |
| `tweaks-panel.jsx` | Dev-only parameter panel — not needed in production |
| `tweaks-app.jsx` | Dev-only |
| `acide-tweaks.jsx` | Dev-only |
| `_blendtest2.html` | Test file |
| `.image-slots.state.json` | Dev sidecar (image-slot persistence) |
| `.thumbnail` | Design tool artifact |

---

## Page structure (acide)

Five full-height sections (`min-height: 100svh`), scroll-linked to the camera rail:

| Section | `id` | `data-prog` | Content |
|---------|------|-------------|---------|
| Hero | `#hero` | `0` | Title "Exhumons / le présent." |
| Manifeste | `#manifeste` | `0.28` | Manifesto quote + vision/mission |
| Core ADN | `#adn` | `0.50` | 6 pillars with hover scramble effect |
| Archive | `#archive` | `0.74` | 3 project cards with image-slot |
| Contact | `#contact` | `0.96` | Channels + newsletter form + footer |

### Fixed overlays (in DOM order, z-index: auto)

1. `<canvas id="acid">` — WebGL dot-grid (acide-engine.js)
2. `<canvas id="splat">` — gaussian splat (splat-rail.js)
3. `.acid-veil` — radial gradient veil
4. `.nav` — fixed navigation (z-index: 10)
5. `.edge-ind.edge-rot` / `.edge-ind.edge-scroll` — lab readouts (left/right, vertical text)
6. `.acid-cur` / `.acid-cur-mini` — custom SVG crosshair cursors

---

## Key technical features

### 1. WebGL dot-grid background (`acide-engine.js`)

- Three.js full-screen quad with custom GLSL fragment shader
- Dot grid (minor + major, 22px cell / 4× major) with mouse-reactive gaussian lens distortion
- Scroll position drifts the grid vertically
- Exported API: `acid.setProgress(p)`, `acid.setMode('light'|'dark')`, `acid.setPrimary(hex)`, `acid.setParams({lines, strength, radius})`
- Uses Three.js directly from importmap (CDN in plain HTML — must be NPM package in Next.js)

### 2. Gaussian splat camera rail (`splat-rail.js`)

- Three.js + `@sparkjsdev/spark` renderer
- Loads `uploads/splat_web_balanced.sog` (NOT the .spz — SPZ v4 not yet supported by web renderers)
- 5-point camera + lookat Catmull-Rom spline, scroll position drives `t ∈ [0,1]`
- Per-section opacity: `[1.0, 0.7, 0.65, 0.8, 0.95]`
- Splat decimation at `density < 0.98`: deterministic hash-based sampling, no spherical harmonics
- 3D lens distortion on the splat (mirrors the 2D grid lens) via Spark dyno worldModifier
- Exported debug hook: `window.__rail`

### 3. Reveal animations

Critical constraint: reveal animations **must not** use `opacity`, `transform`, or `filter` on any element that wraps `mix-blend-mode: difference` text — these properties create a stacking context that isolates the text from the WebGL background, causing a white-flash bug.

Solution used:
- Movement: `position: relative; top: 14px → 0` (does not isolate)
- Blend text fade: animating `color: #000 → #fff` (under `difference`, `#000` is invisible, `#fff` is full effect)
- Non-blend elements (stroked titles, buttons, visuals): safe to use `opacity`

### 4. Custom cursor

SVG cross with rounded angles (not hidden `cursor: none` — uses `cursor: default` plus an overlay). Two layered crosses with different inertia (k=0.32 / k2=0.16). Added only on pointer-fine devices. Class `acid-on` on `<html>`, `acid-live` when mouse is in viewport.

### 5. Parametric S-curve frame

SVG path generated in JS (`acide-app.js:framePath(w,h)`). Applied to `.frame-layer` elements. Uses two S-curve coefficient sets (direct + mirror) to produce the same organic corner shape on all four corners. Scales with `K = min(300, w×0.30, h×0.42)`.

### 6. Pillar title scramble

On `mouseenter` of `.pillar` cards, the `h3` title scrambles character by character (left-to-right resolve, matching case). Duration: `min(360ms, 18*length + 90ms)`. Disabled under `prefers-reduced-motion`.

### 7. Scroll reveals + edge readouts

IntersectionObserver-style logic using `getBoundingClientRect()` in a `requestAnimationFrame` loop. The two edge instruments (`#rot-val`, `#sc-val`) derive their values from `scrollY / max * 360` (rotation) and `* 100` (scroll %).

---

## Next.js migration plan

### Target stack

- **Next.js** (App Router, React 18+)
- **TypeScript** (strict)
- No component library — raw CSS as close as possible to `acide.css`
- Three.js + `@sparkjsdev/spark` as NPM packages
- Onlysans fonts via `next/font/local`
- SVG assets imported directly (as React components or `next/image` inline SVG)
- No Tweaks panel — remove `window.NEOCORE` config bridge entirely

### Architecture

```
app/
  layout.tsx          — html/body, font loading, global CSS
  page.tsx            — five sections (Hero, Manifeste, ADN, Archive, Contact)
  globals.css         — acide.css (adapted, @font-face removed in favor of next/font)
components/
  AcidCanvas.tsx      — client component, mounts acide-engine.js
  SplatCanvas.tsx     — client component, mounts splat-rail.js
  AcidVeil.tsx        — the radial-gradient overlay
  Nav.tsx             — fixed navigation
  EdgeIndicators.tsx  — Rotation + Scroll readouts
  AcidCursor.tsx      — custom SVG cursor (client, pointer-fine only)
  FrameLayer.tsx      — parametric S-curve SVG frame
  RevealWrapper.tsx   — scroll-triggered reveal (top + color animation)
  ImageSlot.tsx       — React port of image-slot.js web component (simplified — no sidecar persistence needed in prod)
  sections/
    Hero.tsx
    Manifeste.tsx
    CoreADN.tsx
    Archive.tsx
    Contact.tsx
lib/
  acide-engine.ts     — unchanged logic, TS types added
  splat-rail.ts       — unchanged logic, TS types added
public/
  assets/             — fonts + SVGs
  uploads/            — splat_web_balanced.sog
```

### Critical constraints for the migration

1. **Stacking context must stay flat** — do not wrap canvases or content in elements that create stacking contexts (no `isolation: isolate`, no `position: fixed` with `z-index` except nav at z-index: 10). The `#acid` and `#splat` canvases must be in the DOM before `.flow` content.

2. **`mix-blend-mode: difference`** — applies to body copy, labels, section heads. These elements must have a WebGL canvas visually behind them. Ensure the canvas is painted in the same stacking context (no `will-change`, no `transform` on wrapper divs).

3. **Three.js / Spark are client-only** — mark `AcidCanvas` and `SplatCanvas` as `'use client'`, import Three.js and Spark only inside `useEffect`.

4. **The `.sog` splat file** — served from `public/uploads/`. The `.spz` file in uploads is SPZ v4 format (not supported yet) — always use `splat_web_balanced.sog`.

5. **Onlysans font** is a trial font (OTF files in `assets/`). Load via `next/font/local` from `public/assets/`.

6. **`image-slot.js`** is a design-tool web component with sidecar persistence — replace with a simple `<img>` or placeholder `<div>` in Next.js (actual images TBD).

7. **Newsletter form** — currently client-side only (no real submission). Wire to an API route or form service in Next.js.

8. **Scroll-based progress** — both `AcidCanvas` and `SplatCanvas` need a shared scroll progress value. Use a context or a module-level event emitter; avoid prop-drilling through React tree as it causes unnecessary re-renders on every scroll frame.

---

## Content (French)

The site is entirely in French. Do not translate. `lang="fr"` on `<html>`.

Key copy:
- Hero: "Exhumons / **le présent.**"
- Manifeste: "Le numérique n'est pas célébré comme progrès, mais étudié comme **trace, ruine, mythe.**"
- Archive projects: en_CORE (2025, L'Envers de la Fête · Lille) / ECHO [0] (2025, La Nuit des Bassins · Arras) / RE:SET (2025, Le Flow · Lille)
- Contact: `contact@neocore.org` / `@neocore_online`

---

## What NOT to do

- Do not add the Tweaks / dev panel — it was a design-time tool only
- Do not change the visual direction — acide.css is the reference, not a starting point to restyle
- Do not use `opacity` or `transform` on any wrapper that contains blend-mode text
- Do not swap the `.sog` splat for `.spz` — SPZ v4 is not supported
- Do not add comments explaining what code does — only add comments for non-obvious constraints
- Do not introduce abstractions beyond what the migration requires
