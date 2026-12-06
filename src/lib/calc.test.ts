import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS as s, type WorkoutEntry } from '@/services/schema';
import { dayStatus, percent, targetKgAtWeek, targetSeries, totals, weekPlan } from './calc';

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

describe('nutrition', () => {
  it('sums calories and protein', () => {
    const f = { id: '1', date: '2026-12-07', slot: 'lunch' as const, name: 'x' };
    expect(totals([{ ...f, kcal: 300, proteinG: 12.5 }, { ...f, kcal: 450, proteinG: 30 }])).toEqual({ kcal: 750, proteinG: 42.5 });
  });

  it('never fakes a percentage without a target', () => {
    expect(percent(500, undefined)).toBeNull();
    expect(percent(500, 0)).toBeNull();
    expect(percent(2500, 1900)).toBe(100);
  });
});

describe('weekPlan', () => {
  const walk = (date: string): WorkoutEntry => ({ id: date, date, kind: 'walk', minutes: 35 });

  it('counts logged sessions inside the program week only', () => {
    const plan = weekPlan(s, '2026-12-09', [walk('2026-12-07'), walk('2026-12-09'), walk('2026-12-14')]);
    expect(plan).toEqual([{ kind: 'walk', perWeek: 5, minutes: 35, doneThisWeek: 2, doneOnDate: true }]);
  });

  it('adds strength training from week 5 in phase 1', () => {
    expect(weekPlan(s, '2027-01-04', []).map((p) => p.kind)).toEqual(['walk', 'strength']);
  });
});
