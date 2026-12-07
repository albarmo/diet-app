import { z } from 'zod';

// Error messages are i18n keys; FormField translates them.
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'common.errors.date' });

// Form helpers. Inputs are strings: accept "99,3" and "99.3"; empty stays undefined (never 0).
const toDecimal = (v: string) => (v.trim() === '' ? undefined : Number(v.trim().replace(',', '.')));
// Whole numbers may carry thousand separators: "1.900" / "1,900" -> 1900.
const toInt = (v: string) => (v.trim() === '' ? undefined : Number(v.replace(/[.,\s]/g, '')));

const num = (min: number, max: number, int = false) => {
  const n = z.number({ error: 'common.errors.number' }).min(min, { error: 'common.errors.range' }).max(max, { error: 'common.errors.range' });
  return int ? n.int({ error: 'common.errors.number' }) : n;
};

export const decimal = (min: number, max: number) => z.string().transform(toDecimal).pipe(num(min, max));
export const optionalDecimal = (min: number, max: number) => z.string().transform(toDecimal).pipe(num(min, max).optional());
export const integer = (min: number, max: number) => z.string().transform(toInt).pipe(num(min, max, true));
export const optionalInteger = (min: number, max: number) => z.string().transform(toInt).pipe(num(min, max, true).optional());

export const MEAL_SLOTS = ['breakfast', 'snack_am', 'lunch', 'snack_pm', 'dinner'] as const;
export const WORKOUT_KINDS = [
  'walk', 'run', 'strength', 'cardio', 'cycling', 'swimming', 'aerobics', 'yoga', 'stretching', 'jump_rope', 'stairs', 'badminton', 'futsal', 'other',
] as const;
/** Time-restricted eating: fasting hours : eating hours. */
export const FASTING_METHODS = ['off', '14:10', '16:8'] as const;

const planItemSchema = z.object({
  kind: z.enum(WORKOUT_KINDS),
  perWeek: num(1, 14, true),
  minutes: num(5, 300, true),
  fromWeek: num(1, 104, true).optional(),
});

export const phaseSchema = z.object({
  endWeek: num(1, 104, true),
  endKg: num(30, 300),
  kcal: num(800, 6000, true),
  plan: z.array(planItemSchema).default([]),
});

export const settingsSchema = z.object({
  startKg: num(30, 300),
  startDate: isoDate,
  heightCm: num(100, 250).optional(),
  proteinG: num(20, 400),
  phases: z
    .array(phaseSchema)
    .min(1)
    .max(8)
    .refine((ps) => ps.every((p, i) => i === 0 || p.endWeek > ps[i - 1].endWeek), { error: 'common.errors.phases' }),
  /** Meals the user eats; daily targets are split across these. Older data without the field gets the default. */
  meals: z.array(z.enum(MEAL_SLOTS)).min(1).default(['breakfast', 'snack_am', 'lunch', 'snack_pm']),
  /** Daily eating window; `opensAt` is local "HH:MM". Older data without the field gets "off". */
  fasting: z
    .object({ method: z.enum(FASTING_METHODS), opensAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: 'common.errors.time' }) })
    .default({ method: 'off', opensAt: '10:00' }),
});

const id = z.string().min(1);

export const weightEntrySchema = z.object({ id, date: isoDate, kg: num(30, 300), waistCm: num(40, 250).optional() });

export const foodEntrySchema = z.object({
  id,
  date: isoDate,
  slot: z.enum(MEAL_SLOTS),
  name: z.string().trim().min(1).max(80),
  // Meals are only marked eaten or not. Older entries may still carry numbers.
  kcal: num(0, 6000, true).optional(),
  proteinG: num(0, 400).optional(),
});

export const workoutEntrySchema = z.object({
  id,
  date: isoDate,
  kind: z.enum(WORKOUT_KINDS),
  minutes: num(1, 600, true),
  steps: num(0, 200_000, true).optional(),
  note: z.string().max(200).optional(),
  /** GPS recording (walk or run). Manual ticks have none. */
  track: z
    .object({
      startedAt: z.string(), // ISO datetime
      distanceM: num(0, 500_000),
      movingS: num(0, 86_400, true), // the timer, without pauses
      elapsedS: num(0, 86_400, true),
      route: z.string().max(300_000), // encoded polyline segments, see lib/geo
      splitsS: z.array(num(0, 86_400, true)), // seconds per full km
    })
    .optional(),
});

/** One logged fast. `date` is the local day it started (for sorting); open while `endedAt` is missing. */
export const fastEntrySchema = z.object({ id, date: isoDate, startedAt: z.iso.datetime(), endedAt: z.iso.datetime().optional() });

/** The example menu chosen for a meal on a date, as an index into lib/menus. Days without one follow the rotation. */
export const menuPickSchema = z.object({ id, date: isoDate, slot: z.enum(MEAL_SLOTS), menu: num(0, 999, true) });

export const dataSchema = z.object({
  version: z.literal(1),
  settings: settingsSchema,
  weights: z.array(weightEntrySchema),
  foods: z.array(foodEntrySchema),
  workouts: z.array(workoutEntrySchema),
  fasts: z.array(fastEntrySchema).default([]), // added later: older data and backups have none
  picks: z.array(menuPickSchema).default([]), // added later too
});

export type MealSlot = (typeof MEAL_SLOTS)[number];
export type WorkoutKind = (typeof WORKOUT_KINDS)[number];
export type PlanItem = z.infer<typeof planItemSchema>;
export type Phase = z.infer<typeof phaseSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type WeightEntry = z.infer<typeof weightEntrySchema>;
export type FoodEntry = z.infer<typeof foodEntrySchema>;
export type WorkoutEntry = z.infer<typeof workoutEntrySchema>;
export type FastEntry = z.infer<typeof fastEntrySchema>;
export type MenuPick = z.infer<typeof menuPickSchema>;
export type FastingMethod = (typeof FASTING_METHODS)[number];
export type AppData = z.infer<typeof dataSchema>;
export type EntryKind = 'weights' | 'foods' | 'workouts' | 'fasts' | 'picks';
export type EntryOf<K extends EntryKind> = AppData[K][number];

/**
 * Initial configuration from "Pelacak Diet 100 ke 75 kg" (editable in Settings).
 * Activity frequencies the CSV leaves open (phase 2/3 walking, light cardio) are assumptions.
 */
export const DEFAULT_SETTINGS: Settings = {
  startKg: 100,
  startDate: '2026-12-07', // day 1: walk + strength
  proteinG: 130,
  meals: ['breakfast', 'snack_am', 'lunch', 'snack_pm'], // no dinner, by the user's choice
  fasting: { method: 'off', opensAt: '10:00' },
  phases: [
    {
      endWeek: 12,
      endKg: 92,
      kcal: 1900,
      plan: [
        { kind: 'walk', perWeek: 5, minutes: 35 },
        { kind: 'strength', perWeek: 2, minutes: 30 }, // from week 1 by the user's choice (CSV: week 5)
      ],
    },
    {
      endWeek: 26,
      endKg: 85,
      kcal: 1850,
      plan: [
        { kind: 'walk', perWeek: 5, minutes: 45 },
        { kind: 'strength', perWeek: 3, minutes: 40 },
        { kind: 'cardio', perWeek: 1, minutes: 20 },
      ],
    },
    {
      endWeek: 40,
      endKg: 75,
      kcal: 1800,
      plan: [
        { kind: 'walk', perWeek: 5, minutes: 45 },
        { kind: 'strength', perWeek: 3, minutes: 45 },
      ],
    },
  ],
};
