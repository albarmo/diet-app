# Codex prompt — RITME workout photos

Paste everything below the line into Codex (or run `codex "$(sed '1,/^---$/d' docs/codex-image-prompt.md)"` from the repo root). It generates the **16 photos** from `docs/ASSETS.md`. The 13 video loops are not covered: they need a video tool and are a separate job.

---

You are generating the workout photos for RITME, a SolidJS diet and exercise tracker in this repository. Read `docs/ASSETS.md`, section "Photos & video", before you start; this prompt follows it.

## Goal

Create 16 WebP photos and save them at the exact paths below. The app already loads these paths and shows a dark gradient until a file exists, so **do not change any code, config or other file**. Only add or replace files under `public/media/`.

Some files may already exist from an earlier run with a navy backdrop and a red wristband. **Regenerate and overwrite all 16** in the new look below, so the set matches.

## Face reference (required for every image)

Every image shows the same man: the person in `docs/reference/albar-character.png`.

- Attach that file to **every** image generation call as the face/character reference. Do not rely on a text description alone.
- Keep his face and hair exactly: an Indonesian man in his 30s, short black hair with a fringe over the forehead, dark-brown eyes, light moustache and goatee stubble, calm neutral expression. Do not beautify, slim, age him or change his skin tone.
- Take only the face and hair from the reference. Ignore its grey backdrop and plain black T-shirt.
- Same outfit in all 16 images: a charcoal-grey crew-neck training T-shirt (#2A2A2E, a little lighter than the backdrop), black track pants, grey training shoes, and a small **neon lime #D9F24A wristband** on the left wrist (the only colour in the frame).
- Never put `docs/reference/` files in `public/`, and never commit them.

## Style (all images)

- Editorial fitness photograph, photorealistic, a dark charcoal studio: backdrop #1A1A1C fading to near-black #0A0A0B at the edges, neutral (not blue) soft directional light from the left, gentle rim light so his outline stays clear against the dark.
- No navy, blue or red anywhere. Neutral blacks and greys, plus the lime wristband.
- Portrait 4:5. Keep his head and the key part of the move in the **upper 60%** of the frame; the bottom 40% is calm dark floor (white text sits there in the app). Leave headroom: the image is cropped to 4:5 later.
- Never: logos, text, numbers or brand marks (also not on clothes or shoes), other people, gym machines or weights, before/after or body comparison, close-ups of the belly or waist, scales, measuring tapes, sweat-drenched "punishment" looks.
- Natural, correct anatomy: check hands, fingers, feet and joints.

## The 16 images

For each, use this prompt: **the style block above + "Use the attached reference image for the face and hair; same person in every image." + the scene below.**

### Session heroes (`public/media/heroes/`, ≤ 180 KB each)

| File | Scene |
|------|-------|
| `strength.webp` | He holds a steady low bodyweight squat on a dark mat, arms extended forward, looking ahead, quietly determined. Shot at a slight three-quarter angle, camera at hip height, face clearly visible. |
| `walk.webp` | He walks briskly, mid-stride, arms swinging naturally, shot from a slight front angle; a hint of a dark path under his feet. Relaxed, purposeful. |
| `run.webp` | He jogs at an easy pace, both feet near the ground, relaxed shoulders, arms in motion, slight front three-quarter angle. Light, not straining. |

### Exercises (`public/media/exercises/`, ≤ 120 KB each)

Full body in frame with some floor visible, on a dark mat, camera at hip height. Each image shows the **start position** of the move (it is also the first frame of a video loop added later), unless the scene says otherwise. Keep the outfit, light and backdrop identical across all 13 so they read as one series.

| File | Scene |
|------|-------|
| `pushup.webp` | Side view. High plank on his hands, hands under the shoulders, body in one straight line from head to heels. |
| `situp.webp` | Side view. Lying on his back, knees bent, feet flat on the mat, fingertips lightly at his temples, head slightly lifted. |
| `squat.webp` | Front three-quarter view. Standing tall, feet shoulder-width apart, arms relaxed at his sides, ready to squat. |
| `glute_bridge.webp` | Side view. Lying on his back, knees bent, feet flat, arms along his sides, palms down. |
| `plank.webp` | Side view. Forearm plank, elbows under the shoulders, straight line from head to heels, gaze to the floor. |
| `lunge.webp` | Side view. Standing tall with hands on his hips, about to step forward. |
| `superman.webp` | Side view. Lying face down on the mat, arms stretched forward past his head, legs straight. |
| `mountain_climber.webp` | Side view. High plank on his hands, with his right knee drawn toward his chest. |
| `march.webp` | Front view. Marching on the spot: right knee lifted to hip height, left arm swinging forward. |
| `arm_circles.webp` | Front view. Standing with feet hip-width, both arms straight out to the sides at shoulder height. |
| `hip_circles.webp` | Front view. Standing with feet hip-width, hands on his hips, hips shifted slightly to one side. |
| `hamstring_stretch.webp` | Side view. Right heel forward on the floor with toes up, hinging gently forward from the hips, hands resting on the left thigh, back straight. |
| `chest_stretch.webp` | Three-quarter back view so the hands are visible. Standing tall, hands clasped behind his back, chest open, shoulders back. |

## Producing the files

1. Generate each image at the largest portrait size the image tool supports. Save the raw output in `tmp/media-src/<name>.png` (create the folder; `tmp/` is git-ignored).
2. Crop to 4:5 and resize to 1080×1350. Check that his head is not cut off; if a centre crop cuts it, crop from lower down instead. On macOS:
   ```bash
   sips --resampleWidth 1080 tmp/media-src/squat.png --out tmp/media-src/squat-1080.png
   sips --cropToHeightWidth 1350 1080 tmp/media-src/squat-1080.png
   ```
   (If the raw image is wider than 4:5, use `--resampleHeight 1350` and `--cropToHeightWidth 1350 1080` instead.)
3. Convert to WebP: `cwebp -q 78 tmp/media-src/squat-1080.png -o public/media/exercises/squat.webp`
4. Check the size with `ls -l`. Over the limit (180 KB heroes, 120 KB exercises)? Lower `-q` in steps of 5 and convert again; don't go below 60.

## Check before you finish

- Compare every image side by side with `docs/reference/albar-character.png`. Regenerate any image where the face drifts (different jaw, hair, age or skin tone), anatomy is wrong, the backdrop or clothes turn navy or blue, any colour other than the lime wristband appears, or any text or logo shows up.
- All 16 files exist at the exact paths and names above (lower case, underscores), each 1080×1350 and under its size limit: `sips -g pixelWidth -g pixelHeight public/media/*/*.webp`.
- `git status` shows only new files under `public/media/` . No other file changed.
- Finish with a table: file, size in KB, and anything you couldn't get right.
