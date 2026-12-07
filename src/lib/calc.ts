import { MEAL_SLOTS, WORKOUT_KINDS, type FoodEntry, type MealSlot, type Phase, type Settings, type WeightEntry, type WorkoutEntry, type WorkoutKind } from '@/services/schema';
import { addDays, daysBetween, programWeek, weekBounds } from './dates';

// Single source of every target, phase and total the UI shows.

const round1 = (n: number) => Math.round(n * 10) / 10;

export const goalKg = (s: Settings) => s.phases[s.phases.length - 1].endKg;
export const lastWeek = (s: Settings) => s.phases[s.phases.length - 1].endWeek;
export const phaseStartWeek = (s: Settings, index: number) => (index === 0 ? 0 : s.phases[index - 1].endWeek);
export const phaseStartKg = (s: Settings, index: number) => (index === 0 ? s.startKg : s.phases[index - 1].endKg);

/** Planned weight at weigh-in week `week` (week 0 = start date), linear within each phase. */
export function targetKgAtWeek(s: Settings, week: number): number {
  for (let i = 0; i < s.phases.length; i++) {
    const p = s.phases[i];
    if (week <= p.endWeek) {
      const from = phaseStartWeek(s, i);
      const fromKg = phaseStartKg(s, i);
      return round1(fromKg + ((p.endKg - fromKg) * Math.max(0, week - from)) / (p.endWeek - from));
    }
  }
  return goalKg(s);
}

/** Weekly target points (week 0..last), for charts and timelines. */
export const targetSeries = (s: Settings) =>
  Array.from({ length: lastWeek(s) + 1 }, (_, week) => ({ week, date: addDays(s.startDate, week * 7), kg: targetKgAtWeek(s, week) }));

export type DayStatus =
  | { status: 'before'; week: null }
  | { status: 'maintenance'; week: number }
  | { status: 'active'; week: number; phaseIndex: number; phase: Phase; targetKg: number };

/** Where `date` sits in the plan. Targets exist only for active weeks: before start and after the last phase there are none. */
export function dayStatus(s: Settings, date: string): DayStatus {
  const week = programWeek(s.startDate, date);
  if (week === null) return { status: 'before', week };
  const phaseIndex = s.phases.findIndex((p) => week <= p.endWeek);
  if (phaseIndex === -1) return { status: 'maintenance', week };
  return { status: 'active', week, phaseIndex, phase: s.phases[phaseIndex], targetKg: targetKgAtWeek(s, week) };
}

/** Calorie/protein targets for a date; null outside active phases (shown as "target not set", never 0). */
export const nutritionTargets = (s: Settings, date: string) => {
  const day = dayStatus(s, date);
  return day.status === 'active' ? { kcal: day.phase.kcal, proteinG: s.proteinG } : null;
};

/** 0–100 for a progress bar; null when there is no target (never divide by an empty/zero target). */
/** Most recent weigh-in on or before `date` (entries are kept sorted by date). */
export const latestOnOrBefore = (weights: WeightEntry[], date: string) => weights.findLast((w) => w.date <= date);

/** The weigh-in already logged on `date`, and the last one before it (entries are kept sorted by date). */
export const weighIns = (weights: WeightEntry[], date: string) => ({
  same: weights.findLast((w) => w.date === date),
  prev: weights.findLast((w) => w.date < date),
});

export const onDate = <T extends { date: string }>(entries: T[], date: string) => entries.filter((e) => e.date === date);

export type PlanProgress = { kind: WorkoutKind; perWeek: number; minutes: number; doneThisWeek: number; doneOnDate: boolean };

/** This week's planned activities with how many were logged; no plan outside active phases. */
export function weekPlan(s: Settings, date: string, workouts: WorkoutEntry[]): PlanProgress[] {
  const day = dayStatus(s, date);
  if (day.status !== 'active') return [];
  const { from, to } = weekBounds(s.startDate, date);
  return day.phase.plan
    .filter((item) => !item.fromWeek || day.week >= item.fromWeek)
    .map((item) => {
      const logged = workouts.filter((w) => w.kind === item.kind && w.date >= from && w.date <= to);
      return { ...item, doneThisWeek: logged.length, doneOnDate: logged.some((w) => w.date === date) };
    });
}

/** Sessions done and planned in a week plan. Extra sessions beyond the plan don't count past 100%. */
export const weekTotals = (week: PlanProgress[]) => ({
  done: week.reduce((n, p) => n + Math.min(p.doneThisWeek, p.perWeek), 0),
  total: week.reduce((n, p) => n + p.perWeek, 0),
});

/** Relative weight of each meal slot; normalised over the meals the user eats. */
export const SLOT_SHARE: Record<MealSlot, number> = { breakfast: 0.25, snack_am: 0.1, lunch: 0.3, snack_pm: 0.1, dinner: 0.25 };

/** Per-slot targets for a date over the user's meals (kcal rounded to 10); null when the day has no nutrition target. */
export function mealTargets(s: Settings, date: string) {
  const day = nutritionTargets(s, date);
  if (!day) return null;
  const slots = MEAL_SLOTS.filter((slot) => s.meals.includes(slot));
  const total = slots.reduce((n, slot) => n + SLOT_SHARE[slot], 0);
  return slots.map((slot) => ({
    slot,
    kcal: Math.round((day.kcal * SLOT_SHARE[slot]) / total / 10) * 10,
    proteinG: Math.round((day.proteinG * SLOT_SHARE[slot]) / total),
  }));
}

// Offsets shift each kind's days in the week. Walk and strength both start on day 1 (offset 0), by the user's choice.
const KIND_OFFSET: Partial<Record<WorkoutKind, number>> = { run: 2, cardio: 6, other: 3 };

/** Days of the 7-day program week (0 = same weekday as the start date) for `perWeek` sessions, spread evenly. */
export const scheduledDays = (kind: WorkoutKind, perWeek: number) =>
  Array.from({ length: Math.min(perWeek, 7) }, (_, i) => (Math.floor((i * 7) / Math.min(perWeek, 7)) + (KIND_OFFSET[kind] ?? 0)) % 7);

/** Activities scheduled for this date (a subset of the week plan); empty on rest days and outside active phases. */
export function dayPlan(s: Settings, date: string, workouts: WorkoutEntry[]): PlanProgress[] {
  const dayIndex = daysBetween(s.startDate, date) % 7;
  return weekPlan(s, date, workouts).filter((p) => scheduledDays(p.kind, p.perWeek).includes(dayIndex));
}

const UNPLANNED_MINUTES = 30;

/** Every workout kind on any date, scheduled or not; the date's scheduled sessions come first. */
export function allWorkouts(s: Settings, date: string, workouts: WorkoutEntry[]): PlanProgress[] {
  const week = weekPlan(s, date, workouts);
  const kinds = new Set([...dayPlan(s, date, workouts).map((p) => p.kind), ...WORKOUT_KINDS]);
  return [...kinds].map(
    (kind) =>
      week.find((p) => p.kind === kind) ?? {
        kind,
        perWeek: 0,
        minutes: UNPLANNED_MINUTES,
        doneThisWeek: 0,
        doneOnDate: workouts.some((w) => w.kind === kind && w.date === date),
      },
  );
}
