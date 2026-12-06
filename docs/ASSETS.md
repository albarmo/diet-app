# RITME — assets to generate (Codex)

Every file below already exists as a **simple placeholder**, so the app works today. Generate the real asset and **overwrite the file at the same path, with the same name and format**. No code changes are needed.

## Rules for every asset

- **Palette only** (brand doc §6): Forest Green `#173D2B`, Fresh Lime `#D7F46B`, Warm Ivory `#F7F6EF`, Paper White `#FFFFFF`, Ink `#202B24`, Soft Sage `#E5ECE1`, Muted Moss `#59665C`, Clay `#B45336` (small accents only).
- **Style:** flat vector, warm minimalism, organic geometry, rounded line caps, 3–5 px Ink outlines where an outline is used. "Soft brutalist" accents are fine (a thick outline, a flat offset shadow). No gradients, glassmorphism or 3D.
- **Never:** human bodies, before/after images, scales with numbers, measuring tapes on a body, medical symbols, food labelled good or bad, text (except the wordmark).
- **SVG:** clean `viewBox`, no embedded bitmaps, no fonts (convert text to outlines), under ~15 KB each, works on both ivory `#F7F6EF` and dark `#151D18` backgrounds unless noted.
- Decorative assets are shown with `alt=""`/`aria-hidden`, so they must carry no meaning the UI doesn't already say.

## Checklist

| # | File | Size / format | Used in |
|---|------|---------------|---------|
| 1 | `public/brand/logo-mark.svg` | SVG, square, `viewBox="0 0 48 48"` | Logo atom (header, sidebar, footer) |
| 2 | `public/brand/logo-wordmark.svg` | SVG, ~160×48 | Docs, future header variant |
| 3 | `public/brand/logo-primary.svg` | SVG, ~210×48 | Docs, OG image source |
| 4 | `public/brand/logo-inverse.svg` | SVG, ~210×48 | Dark/forest backgrounds |
| 5 | `public/favicon.svg` | SVG, 48×48 | Browser tab |
| 6 | `public/favicon.ico` | ICO with 16 + 32 px | Legacy browsers (**missing now**) |
| 7 | `public/apple-touch-icon.png` | PNG 180×180, no transparency | iOS home screen (**missing now**) |
| 8 | `public/icon-192.png`, `public/icon-512.png` | PNG | Future PWA manifest (**missing now**) |
| 9 | `public/icon-maskable-512.png` | PNG 512×512, art inside the centre 80% circle | Future PWA (**missing now**) |
| 10 | `public/og-image.png` | PNG 1200×630 | Link previews (**missing now**) |
| 11 | `public/brand/brand-pattern.svg` | SVG tile 120×120, seamless | Optional backgrounds |
| 12 | `public/brand/illus-hero.svg` | SVG 300×300 | Landing hero |
| 13 | `public/brand/illus-phase-1.svg` … `illus-phase-3.svg` | SVG 240×240 | Landing phase cards |
| 14 | `public/brand/empty-food.svg`, `empty-weight.svg`, `empty-workout.svg`, `empty-generic.svg` | SVG 160×120 | Empty states in the app |

## Prompts

**1 · Rhythm Mark (`logo-mark.svg`)**
> A minimal logo symbol called the Rhythm Mark for a wellness journal app named "ritme". Two or three thick parallel curved strokes with fully rounded ends that step forward gradually, together suggesting an abstract lowercase "r" or a winding walking path. Forest green #173D2B with one stroke in lime #D7F46B. Consistent gap between strokes, optically centred, readable at 16 px. No outline, no shadow, no gradient. Not a scale, measuring tape or medical symbol. Flat SVG, viewBox 0 0 48 48.

**2 · Wordmark (`logo-wordmark.svg`)**
> The word "ritme" in lowercase, geometric-humanist sans-serif in the spirit of Manrope ExtraBold, tight tracking, with one subtle custom detail on the "r" or the "t" (e.g. the r's arm as a rounded arc echoing the Rhythm Mark). Ink #202B24. Text converted to outlines. SVG ~160×48.

**3 · Primary lockup (`logo-primary.svg`)**
> Rhythm Mark (left) + "ritme" wordmark (right), vertically centred, gap ≈ ¼ of the mark width. Ink wordmark, mark in forest/lime. SVG ~210×48, transparent background.

**4 · Inverse lockup (`logo-inverse.svg`)**
> Same lockup on a forest green #173D2B rounded rectangle; wordmark and main strokes in ivory #F7F6EF, accent stroke in lime #D7F46B.

**5–9 · App icons (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192/512.png`, `icon-maskable-512.png`)**
> Square app icon: forest green #173D2B background, the Rhythm Mark in lime #D7F46B (one stroke may be ivory). Simple, bold, centred with generous padding. For the maskable version keep every part of the mark inside the centre circle of radius 40% of the icon. PNGs without transparency for apple-touch-icon. Check legibility at 16, 32 and 48 px.

**10 · OG image (`og-image.png`)**
> 1200×630 social preview. Warm ivory #F7F6EF background, large "ritme" lockup on the left, tagline "Small steps. Steady progress." in bold Manrope-style type (as outlines), a lime #D7F46B highlight block behind "Steady progress." tilted −2°, and three large forest-green Rhythm Lines arcs bleeding off the right edge. No people, no numbers.

**11 · Brand pattern (`brand-pattern.svg`)**
> Seamless 120×120 tile of parallel curved "rhythm lines" with rounded ends, forest green #173D2B at 15% opacity, transparent background. Must tile without visible seams.

**12 · Hero illustration (`illus-hero.svg`)**
> Flat vector still life for a calm, editorial wellness journal: a glass of water, a walking shoe, a bowl of fruit and an open notebook, arranged in a loose cluster. Ivory and white objects with Ink #202B24 3–4 px outlines, forest green and lime accents, one small clay #B45336 detail. Soft organic shapes, slightly playful. Transparent background (it sits on a sage blob). No people, no scale, no text. SVG 300×300.

**13 · Phase illustrations (`illus-phase-1.svg`, `-2`, `-3`)**
> Three matching flat spot illustrations, 240×240, transparent background, Ink outlines, forest/lime/ivory fills.
> - Phase 1 "Build the habit": a single walking shoe mid-step with a short dotted path behind it.
> - Phase 2 "Add strength": a dumbbell resting on a gently curved path line.
> - Phase 3 "Keep the muscle": a protein bowl (eggs, greens, grains) inside an open orbit arc.
> Note: phase 2's card is lime and phase 3's is forest green — keep enough Ink outline contrast on both.

**14 · Empty states (`empty-food.svg`, `empty-weight.svg`, `empty-workout.svg`, `empty-generic.svg`)**
> Four tiny, quiet spot illustrations, 160×120, transparent background, Muted Moss #59665C outlines with white/sage fills and a single lime accent. An empty bowl; a simple bathroom-scale shape with no numbers; a resting walking shoe; a blank notebook page. Friendly, never sad or scolding. Each sits on a soft sage ground ellipse.
