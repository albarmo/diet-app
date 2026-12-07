# RITME — assets to generate (Codex)

Every SVG below already exists as a **simple placeholder**, so the app works today. Generate the real asset and **save it at the same path, with the same name and format**. No code changes are needed.

**Visual direction:** sport-editorial, like a modern sports academy campaign. A bright sky-blue field, soft white clouds, giant condensed uppercase headlines, and a single scarlet accent for the action.

## Rules for every asset

- **Palette only:** Sky Blue `#2C99D6`, Deep Sky `#1A73AB`, Cloud White `#F8FAFC`, Paper White `#FFFFFF`, Navy `#0F2236`, Slate `#64748B`, light tint `#EEF4F9`, and **Scarlet Red `#EB2F33` as the only accent** (one small element per asset at most, e.g. a shoe, a wristband, a dot).
- **Illustration style:** flat vector, clean geometric shapes, rounded caps, 3–4 px Navy outlines where an outline is used. No gradients, glassmorphism or 3D.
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
| 14 | `public/brand/empty-food.svg`, `empty-weight.svg`, `empty-workout.svg`, `empty-generic.svg` | SVG 160×120 | Empty states in the app |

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
> 1200×630 social preview in the hero style: sky-blue background with soft white clouds along the bottom, a giant white condensed uppercase "LANGKAH KECIL." (Anton-like, as outlines) with a Scarlet #EB2F33 period, and the RITME lockup small in the top-left. No numbers.

**11 · Brand pattern (`brand-pattern.svg`)**
> Seamless 120×120 tile of thin parallel diagonal stride lines with rounded ends, Sky Blue #2C99D6 at 15% opacity, transparent background. Must tile without visible seams.

**14 · Empty states (`empty-food.svg`, `empty-weight.svg`, `empty-workout.svg`, `empty-generic.svg`)**
> Four tiny, quiet spot illustrations, 160×120, transparent background, Slate #64748B outlines with white and #EEF4F9 fills and one small Sky Blue accent. An empty bowl; a simple bathroom-scale shape with no numbers; a resting running shoe; a blank notebook page. Friendly, never scolding. Each sits on a soft #EEF4F9 ground ellipse.

---

## Photos & video (`public/media/`)

The dark, photo-led screens (session cards, the strength workout intro and player) load these files by path. A missing file falls back to a dark gradient with the stride lines, so the app works without it. Drop a file at its path and it shows up; no code changes. Paths come from `src/lib/media.ts`. **Ready-made Codex prompt for the 16 photos:** [`docs/codex-image-prompt.md`](codex-image-prompt.md).

**Visual direction:** matches the app's black and neon lime palette. A dark charcoal studio (`#1A1A1C` backdrop, falling off to near-black `#0A0A0B` at the edges) with soft, directional light from one side. One recurring coach, the character in the face reference below, in a charcoal-grey T-shirt (`#2A2A2E`, lighter than the backdrop so he doesn't disappear into it), black track pants and grey training shoes. **One** small neon lime `#D9F24A` accent per frame: a wristband on the left wrist. No other strong colour (no navy, blue or red). Calm, capable, focused on the movement.

> The first photos were made with the earlier navy backdrop and red wristband. Regenerate those too, so the whole set reads as one series.

**Rules for every photo and loop**

- **Every photo or loop with a person uses the face reference** (next section). No other people, no crowds.
- Never: logos, text or brand marks (including on clothing and shoes), before/after or body comparisons, close-ups of bellies/waists, scales, measuring tapes, sweaty "punishment" imagery, gyms full of machines. The moves need no equipment, so neither does the photo (a mat is fine).
- The bottom ~40% sits under a dark scrim with white text on it: keep faces and the key part of the move in the **upper 60%**, and the bottom calm.
- Full body in frame for exercises, with some floor visible. Shot straight on or at a slight angle, camera at hip height.
- Photos are decorative (`alt=""`): the screen already names the move, so a photo must never be the only place a detail lives.
- Loops are silent, start and end on the same frame so they repeat without a jump, and show **one clean rep** at a steady tempo. The still photo is the loop's first frame (it is the poster, the offline view and the reduced-motion view).

### Face reference (every image with a person)

**Reference:** `docs/reference/albar-character.png` (kept out of `public/` on purpose: anything there is published with the app and downloaded by the offline cache). Every image or loop that shows a person (15–17 and all 13 exercises, so 16 photos and 13 loops) must show this same person.

- Pass the file as the **face / character reference** in the generator (image prompt, "character reference", face swap or IP-Adapter, whatever the tool offers), not only as a text description, and keep it on for every image in the set.
- Keep the face as it is: an Indonesian man in his 30s with short black hair and a fringe falling over the forehead, dark-brown eyes, a light moustache and goatee stubble, and a calm, neutral expression. Don't beautify, slim, age or change the skin tone.
- Only the face and hair come from the reference. Pose, outfit, light and background follow the prompt: drop the grey backdrop and the plain black T-shirt from the source photo.
- The same face, hair and outfit across the whole set, so it reads as one coach. For the hero shots the face may be a little larger in frame; in the exercise shots full body comes first, with the face recognisable but not a close-up.
- Check every result side by side with the reference before saving. Redo it if the face drifts (different jaw, hair or age), the hands or limbs are malformed, or the result looks like a different person.
- Add this sentence to every people prompt: *"Use the attached reference image for the face and hair; same person in every image."*

### Checklist

| # | File | Size / format | Limit | Used in |
|---|------|---------------|-------|---------|
| 15 | `public/media/heroes/strength.webp` | 1080×1350 (4:5) WebP | ≤ 180 KB | Strength session card, workout intro, finish screen |
| 16 | `public/media/heroes/walk.webp` | 1080×1350 WebP | ≤ 180 KB | Brisk walk session card |
| 17 | `public/media/heroes/run.webp` | 1080×1350 WebP | ≤ 180 KB | Run session card |
| 18 | `public/media/exercises/<key>.webp` × 13 | 1080×1350 WebP | ≤ 120 KB each | Workout intro rows, player poster |
| 19 | `public/media/exercises/<key>.gif` × 13 | 400×500 animated GIF, loops | ≤ 900 KB each | Player background over the still |
| 20 | `public/media/heroes/<kind>.gif` × 3 | 400×500 animated GIF, loops | ≤ 900 KB each | Session cards, workout intro and player hero |

In total: 24 workout photos and 21 GIF loops are present. **Still to make: 3 GIFs** (`stairs`, `badminton`, `futsal`), see "New workout kinds" below. GIFs are left out of the offline precache on purpose (`vite.config.ts`); offline, the still photo under each loop shows. Reduced motion shows only the still.

### Prompts — heroes

Shared prefix for 15–17: *"Editorial fitness photograph, dark charcoal studio backdrop #1A1A1C fading to near-black #0A0A0B, soft side light, 4:5 portrait, the man from the attached face reference (same face and hair) in a charcoal-grey T-shirt and black track pants, one small neon lime #D9F24A wristband as the only colour accent, no logos or text, subject in the upper 60% of the frame, calm empty space at the bottom."*

| # | File | Prompt (after the prefix) |
|---|------|---------------------------|
| 15 | `heroes/strength.webp` | The coach holding a steady low squat on a dark mat, arms forward, looking ahead, quietly determined. |
| 16 | `heroes/walk.webp` | The coach mid-stride in a brisk walk, arms swinging naturally, shot from a slight front angle; a hint of a dark path under his feet. |
| 17 | `heroes/run.webp` | The coach jogging at an easy pace, both feet near the ground, relaxed shoulders, motion in the arms. |

### Prompts — exercises

Use the same prefix plus: *"full body in frame, plain dark floor or a dark mat, same person (from the face reference), outfit and light across the whole set"* so the 13 files read as one series. Every move shows the same coach. For the loop, describe one rep from the start position back to the start position.

| Key (file name) | Move (ID) | Still = start position | Loop (one rep) |
|-----------------|-----------|------------------------|----------------|
| `pushup` | Push up | High plank on hands, body in a straight line (knees down is fine) | Lower the chest to just above the floor, press back up |
| `situp` | Sit up | Lying on the back, knees bent, feet flat, hands lightly at the temples | Curl up to sitting, lower back down with control |
| `squat` | Squat | Standing, feet shoulder-width, arms relaxed | Sit back to thighs near parallel with arms forward, stand up |
| `glute_bridge` | Glute bridge | Lying on the back, knees bent, arms by the sides | Lift the hips to a straight line from knees to shoulders, lower |
| `plank` | Plank | Forearm plank, side view, straight line head to heels | Hold still with steady breathing; only a slow breath moves (a 4 s held loop) |
| `lunge` | Lunge | Standing tall, hands on hips | Step forward, lower until both knees are about 90°, push back to standing |
| `superman` | Superman | Lying face down, arms stretched forward | Lift arms, chest and legs a little off the floor, hold a beat, lower |
| `mountain_climber` | Mountain climber | High plank | Drive the right knee then the left knee toward the chest at an easy pace |
| `march` | Jalan di tempat | Standing tall, arms relaxed | March on the spot, knees to hip height, arms swinging (2 steps) |
| `arm_circles` | Putar lengan | Standing, arms out to the sides at shoulder height | One full slow circle forward with both arms |
| `hip_circles` | Putar pinggul | Standing, feet hip-width, hands on hips | One slow full circle of the hips |
| `hamstring_stretch` | Peregangan paha belakang | Standing, one heel forward on the floor, toes up, hands on the thigh | Hinge forward gently into the stretch, breathe, return (slow) |
| `chest_stretch` | Peregangan dada | Standing, hands clasped behind the back | Open the chest and lift the hands slightly, breathe, release (slow) |

### New workout kinds (photos present, 3 GIFs to make)

One pair per kind, for its card on the workout page. Until its GIF exists a card shows the still photo. Light cardio, stretching and other need nothing: they reuse `march`, `hamstring_stretch` and `arm_circles` (`BORROWED` in `src/lib/media.ts`).

| # | Kind (ID) | Photo, 1080×1350 WebP, ≤ 180 KB | GIF, 400×500, loops, ≤ 600 KB |
|---|-----------|----------------------------------|-------------------------------|
| 21 | Bersepeda | `public/media/heroes/cycling.webp` | `public/media/heroes/cycling.gif` |
| 22 | Renang | `public/media/heroes/swimming.webp` | `public/media/heroes/swimming.gif` |
| 23 | Senam | `public/media/heroes/aerobics.webp` | `public/media/heroes/aerobics.gif` |
| 24 | Yoga | `public/media/heroes/yoga.webp` | `public/media/heroes/yoga.gif` |
| 25 | Lompat tali | `public/media/heroes/jump_rope.webp` | `public/media/heroes/jump_rope.gif` |
| 26 | Naik tangga | `public/media/heroes/stairs.webp` | `public/media/heroes/stairs.gif` |
| 27 | Bulu tangkis | `public/media/heroes/badminton.webp` | `public/media/heroes/badminton.gif` |
| 28 | Futsal | `public/media/heroes/futsal.webp` | `public/media/heroes/futsal.gif` |

The GIF limit is lower than for the older loops because the workout page shows 14 cards at once.

**Attach two images to every generation:** `docs/reference/albar-character.png` for the face, and `public/media/heroes/walk.webp` for the look. The second one keeps the new cards in the same series as the photos the app has now (navy studio, navy T-shirt, red wristband). If the whole set is redone in charcoal and lime, redo `walk.webp` first and attach that one.

The rules above still apply, with one exception: the sport's own plain, unbranded equipment is allowed (a bike, a rope, a racket, a ball).

**Photo prompt** = this prefix + the scene:

> Editorial fitness photograph, photorealistic, 4:5 portrait. Use the first attached image for the face and hair: same person, unchanged. Match the second attached image exactly for backdrop, floor, light, outfit and wristband. Full body in frame, camera at hip height, head and the key part of the move in the upper 60%, calm empty dark floor in the bottom 40%. Nothing important in the top-right corner. No logos, text, numbers or other people.

**GIF prompt** (image-to-video, with the finished photo as the **first and last frame**) = this prefix + the motion:

> Locked camera, no zoom or pan, background and light unchanged, same person, natural anatomy. One seamless cycle of 2–3 seconds that ends exactly where it starts, steady easy tempo, no cuts, no sound.

| File | Scene (photo) | Motion (GIF) |
|------|---------------|--------------|
| `cycling` | Riding a plain matte-black city bike, three-quarter front view, hands on the bars, plain dark helmet, looking ahead. | Pedals one full turn on the spot, wheels spinning, upper body steady. |
| `swimming` | Front crawl in a dark, calm indoor pool, side view at water level, navy long-sleeve rash guard, plain dark cap and goggles pushed up so the face is visible, one arm reaching forward. Same light as the reference; dark water in place of the floor. | One slow arm cycle, left then right, with soft ripples; he stays in the same place in the frame. |
| `aerobics` | Standing in a side step, both arms raised to shoulder height, light on his feet, relaxed friendly expression. | Step right with arms up, back to centre, step left with arms up, back to the start. |
| `yoga` | Warrior II on a dark mat, barefoot, front knee bent, arms stretched out level, looking over the front hand. | Holds the pose; only a slow breath in and out, with the arms lifting very slightly. |
| `jump_rope` | Mid-skip just above the floor, elbows close to the body, thin plain black rope in an arc below the feet. | Two small, easy jumps with the rope passing once under each. |
| `stairs` | Climbing three plain dark concrete steps, three-quarter front view, one foot on the next step, arms swinging. | Steps up one stair and back down to the start, arms swinging. |
| `badminton` | Ready stance, plain dark racket raised in the right hand, white shuttlecock in the air in front of him, eyes on it. | One gentle overhead swing that taps the shuttlecock upward, then back to the ready stance as it drops. |
| `futsal` | Standing with the sole of one foot on a plain dark-grey ball, arms slightly out for balance, looking ahead. | Rolls the ball a little to the side with the sole and back, then settles. |

### Food hero (present)

| # | File | Size / format | Limit | Used in |
|---|------|---------------|-------|---------|
| 29 | `public/media/heroes/food.webp` | 1600×1067 WebP | ≤ 180 KB | Top of the food page |

The current file is [a photo by @flash_studio on Unsplash](https://unsplash.com/photos/a-plate-of-food-PlHLf3PJuiI), free to use under the [Unsplash License](https://unsplash.com/license), no attribution required. To replace it with a generated one, use the prompt below. No person, so no face reference. Attach `public/media/heroes/walk.webp` for the colour of the light and backdrop only.

> Editorial food photograph, photorealistic, 3:2 landscape, seen from above at a slight angle. One simple home-cooked Indonesian meal on a plain dark ceramic plate: red rice, grilled chicken breast, tempeh, stir-fried spinach and a halved boiled egg, with a small bowl of papaya beside it. Dark navy to near-black matte table, soft light from the left like the attached image, natural food colours as the only bright part. The plate sits centred from left to right and fully inside the upper 60% of the frame; the bottom 40% is empty dark table (white text sits there). No people, hands, text, logos, packaging, scales or measuring tools.

### Producing the files

```bash
# Photo: resize to 1080×1350 (crop to 4:5 first) and compress to WebP.
cwebp -q 78 -resize 1080 1350 in.jpg -o public/media/exercises/squat.webp

# GIF loop: trim to one cycle, 400×500, 12 fps, its own 96-colour palette.
ffmpeg -i in.mp4 -t 3 -vf "fps=12,scale=400:500:force_original_aspect_ratio=increase,crop=400:500,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" \
  -loop 0 public/media/heroes/cycling.gif
```

Check every file on the dark theme in the app: the title must stay readable over the bottom of the photo, and a loop must not jump when it repeats. Keep each file under its limit; lower `fps` or `max_colors` (GIF) or `-q` (photo) if it is too big.
