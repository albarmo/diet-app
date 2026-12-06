
/**
 * Paths of photos and animated GIF loops in public/media (see docs/ASSETS.md). Files may not exist yet:
 * the Photo atom falls back to a brand gradient, so every screen works before the assets land.
 */
const BASE = '/media';

export type HeroKind = 'strength' | 'walk' | 'run';

export const exercisePhoto = (key: string) => `${BASE}/exercises/${key}.webp`;
export const exerciseLoop = (key: string) => `${BASE}/exercises/${key}.gif`;
export const heroPhoto = (kind: HeroKind) => `${BASE}/heroes/${kind}.webp`;
export const heroLoop = (kind: HeroKind) => `${BASE}/heroes/${kind}.gif`;
