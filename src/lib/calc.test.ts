import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS, WORKOUT_KINDS, type WorkoutEntry } from '@/services/schema';

// Pinned: the default start date may move for testing; these cases are written for a 7 Dec start.
const s = { ...DEFAULT_SETTINGS, startDate: '2026-12-07' };
import { addDays } from './dates';
import { allWorkouts, dayPlan, dayStatus, mealTargets, scheduledDays, targetKgAtWeek, targetSeries, weekPlan, weighIns } from './calc';

describe('weekly weight targets match the CSV plan', () => {
  it.each([
    [0, 100], [1, 99.3], [2, 98.7], [5, 96.7], [12, 92],
    [13, 91.5], [26, 85], [27, 84.3], [30, 82.1], [36, 77.9], [37, 77.1], [39, 75.7], [40, 75],
  ])('week %i -> %f kg', (week, kg) => expect(targetKgAtWeek(s, week)).toBe(kg));

  it('stays at goal after the last phase', () => expect(targetKgAtWeek(s, 60)).toBe(75));

  it('dates weigh-ins weekly from the start date', () => {
    const series = targetSeries(s);
    expect(series).toHaveLength(41);
    expect(series[1]).toEqual({ week: 1, date: '2026-12-14', kg: 99.3 });
    expect(series[40].date).toBe('2027-09-13');
  });
});

describe('dayStatus', () => {
  it('has no targets before the start', () => expect(dayStatus(s, '2026-12-06').status).toBe('before'));

  it('maps dates to program weeks and phases', () => {
    const first = dayStatus(s, '2026-12-07');
    expect(first).toMatchObject({ status: 'active', week: 1, phaseIndex: 0 });
    expect(dayStatus(s, '2027-03-01')).toMatchObject({ week: 13, phaseIndex: 1 }); // CSV week-13 row is phase 2
    expect(dayStatus(s, '2027-09-12')).toMatchObject({ week: 40, phaseIndex: 2 });
    expect(dayStatus(s, '2027-09-13').status).toBe('maintenance');
  });
});

describe('weekPlan', () => {
  const walk = (date: string): WorkoutEntry => ({ id: date, date, kind: 'walk', minutes: 35 });

  it('counts logged sessions inside the program week only', () => {
    const plan = weekPlan(s, '2026-12-09', [walk('2026-12-07'), walk('2026-12-09'), walk('2026-12-14')]);
    expect(plan[0]).toEqual({ kind: 'walk', perWeek: 5, minutes: 35, doneThisWeek: 2, doneOnDate: true });
  });

  it('includes strength training from week 1 in phase 1', () => {
    expect(weekPlan(s, '2026-12-07', []).map((p) => p.kind)).toEqual(['walk', 'strength']);
  });

  it('holds back an item until its fromWeek', () => {
    const phases = s.phases.map((p, i) => (i === 0 ? { ...p, plan: [p.plan[0], { ...p.plan[1], fromWeek: 5 }] } : p));
    expect(weekPlan({ ...s, phases }, '2026-12-07', []).map((p) => p.kind)).toEqual(['walk']);
    expect(weekPlan({ ...s, phases }, '2027-01-04', []).map((p) => p.kind)).toEqual(['walk', 'strength']);
  });
});

describe('daily meal targets', () => {
  it('splits the phase target across all five slots', () => {
    const slots = mealTargets({ ...s, meals: ['breakfast', 'snack_am', 'lunch', 'snack_pm', 'dinner'] }, '2026-12-07')!;
    expect(slots.map((m) => m.slot)).toEqual(['breakfast', 'snack_am', 'lunch', 'snack_pm', 'dinner']);
    expect(slots.find((m) => m.slot === 'lunch')).toEqual({ slot: 'lunch', kcal: 570, proteinG: 39 });
    expect(Math.abs(slots.reduce((n, m) => n + m.kcal, 0) - 1900)).toBeLessThanOrEqual(20);
  });
  it('moves a skipped meal into the others (default: no dinner)', () => {
    const slots = mealTargets(s, '2026-12-07')!;
    expect(slots.map((m) => m.slot)).toEqual(['breakfast', 'snack_am', 'lunch', 'snack_pm']);
    expect(slots.find((m) => m.slot === 'lunch')).toEqual({ slot: 'lunch', kcal: 760, proteinG: 52 });
    expect(Math.abs(slots.reduce((n, m) => n + m.kcal, 0) - 1900)).toBeLessThanOrEqual(20);
  });
  it('has no targets before the start', () => expect(mealTargets(s, '2026-12-06')).toBeNull());
});

describe('daily workout schedule', () => {
  it('schedules each activity exactly perWeek times per program week', () => {
    const start = '2027-03-08'; // first day of week 14 (phase 2)
    const days = Array.from({ length: 7 }, (_, i) => dayPlan(s, addDays(start, i), []));
    for (const item of weekPlan(s, start, [])) {
      expect(days.filter((d) => d.some((p) => p.kind === item.kind)).length).toBe(item.perWeek);
    }
  });
  it('starts strength on day 1', () => expect(scheduledDays('strength', 3)).toEqual([0, 2, 4]));
  it('puts walk and strength on day 1 of week 1 and marks logged items done', () => {
    const day1 = dayPlan(s, '2026-12-07', [{ id: 'a', date: '2026-12-07', kind: 'walk', minutes: 35 } as WorkoutEntry]);
    expect(day1).toEqual([
      expect.objectContaining({ kind: 'walk', doneOnDate: true }),
      expect.objectContaining({ kind: 'strength', doneOnDate: false }),
    ]);
  });
});

describe('allWorkouts', () => {
  const kinds = (date: string) => allWorkouts(s, date, []).map((p) => p.kind);

  it('offers every kind before the start, on rest days and after the program', () => {
    for (const date of ['2026-12-06', '2026-12-13', '2027-09-13']) expect(kinds(date)).toEqual(WORKOUT_KINDS);
  });
  it('puts scheduled sessions first', () => expect(kinds('2026-12-07').slice(0, 4)).toEqual(['walk', 'strength', 'run', 'cardio']));
  it('keeps planned minutes and marks unplanned kinds done', () => {
    const all = allWorkouts(s, '2026-12-07', [{ id: 'a', date: '2026-12-07', kind: 'run', minutes: 30 }]);
    expect(all.find((p) => p.kind === 'walk')).toMatchObject({ minutes: 35, doneOnDate: false });
    expect(all.find((p) => p.kind === 'run')).toMatchObject({ minutes: 30, doneOnDate: true });
  });
});

describe('weighIns', () => {
  const weights = [{ id: 'a', date: '2026-12-01', kg: 99 }, { id: 'b', date: '2026-12-05', kg: 98 }, { id: 'c', date: '2026-12-09', kg: 97 }];
  it('finds the same day and the one before it, never a later one', () => {
    expect(weighIns(weights, '2026-12-05')).toEqual({ same: weights[1], prev: weights[0] });
    expect(weighIns(weights, '2026-12-07')).toEqual({ same: undefined, prev: weights[1] });
    expect(weighIns(weights, '2026-11-30')).toEqual({ same: undefined, prev: undefined });
  });
});
