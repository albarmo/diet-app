# RITME — assets to generate (Codex)

Every SVG below already exists as a **simple placeholder**, so the app works today. The two hero photos (#15, #16) are missing on purpose: until they exist the hero falls back to the sky colour plus CSS clouds. Generate the real asset and **save it at the same path, with the same name and format**. No code changes are needed.

**Visual direction:** sport-editorial, like a modern sports academy campaign. A bright sky-blue field, soft white clouds, a giant condensed uppercase headline, one athletic person cut out and overlapping the type, and a single scarlet accent for the action.

## Rules for every asset

- **Palette only:** Sky Blue `#2C99D6`, Deep Sky `#1A73AB`, Cloud White `#F8FAFC`, Paper White `#FFFFFF`, Navy `#0F2236`, Slate `#64748B`, light tint `#EEF4F9`, and **Scarlet Red `#EB2F33` as the only accent** (one small element per asset at most, e.g. a shoe, a wristband, a dot).
- **Illustration style:** flat vector, clean geometric shapes, rounded caps, 3–4 px Navy outlines where an outline is used. No gradients, glassmorphism or 3D.
- **Photo style (#15, #16):** bright, airy, high-key daylight, crisp edges, natural skin tones, editorial sports campaign feel.
- **Never:** before/after or body-comparison images, focus on body shape or weight, scales with numbers, measuring tapes on a body, medical symbols, food labelled good or bad, text (except the wordmark).
- **SVG:** clean `viewBox`, no embedded bitmaps, no fonts (convert text to outlines), under ~15 KB each, works on both Cloud White `#F8FAFC` and dark navy `#0B1622` backgrounds unless noted.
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
| 15 | `public/brand/hero-sky.jpg` | JPG 2400×1600, ≤ 400 KB | Landing hero background (**missing now**) |
| 16 | `public/brand/hero-athlete.png` | PNG with transparency, ~1400×1800, ≤ 700 KB | Landing hero cutout over the headline (**missing now**) |

## Prompts

**1 · Mark (`logo-mark.svg`)**
> A minimal, sporty logo symbol for a habit-tracking app named "RITME". Two thick strokes with rounded ends stepping forward like a stride, together suggesting an abstract "R" or a forward-moving path. One stroke Sky Blue #2C99D6, one Scarlet Red #EB2F33. Bold, optically centred, readable at 16 px. No outline, shadow or gradient. Not a scale, measuring tape or medical symbol. Flat SVG, viewBox 0 0 48 48.

**2 · Wordmark (`logo-wordmark.svg`)**
> "RITME" in a tall condensed uppercase sans-serif in the spirit of Anton, very tight, athletic, with a small Scarlet #EB2F33 period after it. Navy #0F2236. Text converted to outlines. SVG ~160×48.

**3 · Primary lockup (`logo-primary.svg`)**
> Mark (left) + wordmark (right), vertically centred, gap ≈ ¼ of the mark width. Navy wordmark. SVG ~210×48, transparent background.

**4 · Inverse lockup (`logo-inverse.svg`)**
> Same lockup in white on a Sky Blue #2C99D6 rounded rectangle; the accent stroke and the period stay Scarlet #EB2F33.

**5–9 · App icons (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192/512.png`, `icon-maskable-512.png`)**
> Square app icon: Sky Blue #2C99D6 background, the mark in white with one Scarlet #EB2F33 stroke. Simple, bold, centred with generous padding. For the maskable version keep every part of the mark inside the centre circle of radius 40% of the icon. PNGs without transparency for apple-touch-icon. Check legibility at 16, 32 and 48 px.

**10 · OG image (`og-image.png`)**
> 1200×630 social preview in the hero style: sky-blue background with soft white clouds along the bottom, a giant white condensed uppercase "LANGKAH KECIL." (Anton-like, as outlines) with a Scarlet #EB2F33 period, and the RITME lockup small in the top-left. Optionally the hero athlete cutout overlapping the headline. No numbers.

**11 · Brand pattern (`brand-pattern.svg`)**
> Seamless 120×120 tile of thin parallel diagonal stride lines with rounded ends, Sky Blue #2C99D6 at 15% opacity, transparent background. Must tile without visible seams.

**12 · Hero illustration (`illus-hero.svg`)** — *now optional (the landing hero uses #15/#16)*
> Flat vector cluster: a water bottle, a running shoe with a Scarlet sole, a bowl of fruit, a notebook. White objects, Navy outlines, Sky Blue accents. Transparent background, no people, no text. SVG 300×300.

**13 · Phase illustrations (`illus-phase-1.svg`, `-2`, `-3`)**
> Three matching flat spot illustrations, 240×240, transparent background, Navy #0F2236 outlines, white and Sky Blue fills, one Scarlet detail each.
> - Phase 1 "Build the habit": a running shoe mid-step with a short dotted path behind it.
> - Phase 2 "Add strength": a dumbbell resting on a gently curved path line.
> - Phase 3 "Keep the muscle": a protein bowl (eggs, greens, grains) inside an open orbit arc.
> Card backgrounds: phase 1 white, phase 2 Deep Sky #1A73AB, phase 3 Navy #0F2236 — give each illustration a white fill/outline that reads on its card.

**14 · Empty states (`empty-food.svg`, `empty-weight.svg`, `empty-workout.svg`, `empty-generic.svg`)**
> Four tiny, quiet spot illustrations, 160×120, transparent background, Slate #64748B outlines with white and #EEF4F9 fills and one small Sky Blue accent. An empty bowl; a simple bathroom-scale shape with no numbers; a resting running shoe; a blank notebook page. Friendly, never scolding. Each sits on a soft #EEF4F9 ground ellipse.

**15 · Hero sky (`hero-sky.jpg`)**
> Wide photograph of a clear, saturated sky-blue sky (close to #2C99D6) with soft, bright white cumulus clouds piled along the bottom third and a few wisps higher up. High-key daylight, no sun flare, no horizon, no buildings, no people, no text. The top 60% must stay fairly clean blue so a giant white headline reads on it. 2400×1600 JPG, ≤ 400 KB.

**16 · Hero athlete cutout (`hero-athlete.png`)**
> Full-body photo of one adult mid-stride in a dynamic, joyful power-walk or light jog, captured from a low angle as if leaping across the sky. White sporty outfit (jacket and shorts or skirt), **bright scarlet #EB2F33 running shoes** as the only red. Natural, healthy, everyday-athletic build; the pose says energy and momentum, not body shape. Clean studio-quality cutout with a **transparent background**, soft natural edge (hair kept), lit from upper left to match a daylight sky. Facing left-to-right toward the headline. No logos, no text, no props with numbers. PNG with alpha, ~1400×1800, ≤ 700 KB (export WebP too if you like, keep the PNG name).
