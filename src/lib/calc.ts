import type { FoodEntry, Phase, Settings, WeightEntry, WorkoutEntry, WorkoutKind } from '@/services/schema';
import { addDays, programWeek, weekBounds } from './dates';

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

export const totals = (foods: FoodEntry[]) =>
  foods.reduce((t, f) => ({ kcal: t.kcal + f.kcal, proteinG: t.proteinG + f.proteinG }), { kcal: 0, proteinG: 0 });

/** 0–100 for a progress bar; null when there is no target (never divide by an empty/zero target). */
export const percent = (value: number, target?: number | null) =>
  target ? Math.min(100, Math.max(0, (value / target) * 100)) : null;

/** Most recent weigh-in on or before `date` (entries are kept sorted by date). */
export const latestOnOrBefore = (weights: WeightEntry[], date: string) => weights.findLast((w) => w.date <= date);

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
