
/**
 * Paths of photos and video loops in public/media (see docs/ASSETS.md). Files may not exist yet:
 * the Photo atom falls back to a brand gradient, so every screen works before the assets land.
 */
const BASE = '/media';

export type Loop = { webm: string; mp4: string };
export type HeroKind = 'strength' | 'walk' | 'run';

export const exercisePhoto = (key: string) => `${BASE}/exercises/${key}.webp`;
export const exerciseLoop = (key: string): Loop => ({ webm: `${BASE}/exercises/${key}.webm`, mp4: `${BASE}/exercises/${key}.mp4` });
export const heroPhoto = (kind: HeroKind) => `${BASE}/heroes/${kind}.webp`;
