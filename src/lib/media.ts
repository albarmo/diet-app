import type { WorkoutKind } from '@/services/schema';

/**
 * Paths of photos and animated GIF loops in public/media (see docs/ASSETS.md). Files may not exist yet:
 * the Photo atom falls back to a brand gradient, so every screen works before the assets land.
 */
const BASE = '/media';

// Kinds that show an existing exercise instead of a hero of their own.
const BORROWED: Partial<Record<WorkoutKind, string>> = { cardio: 'exercises/march', stretching: 'exercises/hamstring_stretch', other: 'exercises/arm_circles' };
const hero = (kind: WorkoutKind) => `${BASE}/${BORROWED[kind] ?? `heroes/${kind}`}`;

export const exercisePhoto = (key: string) => `${BASE}/exercises/${key}.webp`;
export const exerciseLoop = (key: string) => `${BASE}/exercises/${key}.gif`;
export const foodPhoto = `${BASE}/heroes/food.webp`;
export const heroPhoto = (kind: WorkoutKind) => `${hero(kind)}.webp`;
export const heroLoop = (kind: WorkoutKind) => `${hero(kind)}.gif`;
