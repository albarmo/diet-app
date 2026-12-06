import { describe, expect, it } from 'vitest';

import { addDays, daysBetween, programWeek, toISODate, weekBounds } from './dates';

describe('local dates', () => {
  it('formats in local time, not UTC', () => expect(toISODate(new Date(2026, 11, 7, 23, 59))).toBe('2026-12-07'));

  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(daysBetween('2026-12-07', '2027-09-13')).toBe(280);
  });

  it('numbers program weeks from the start day', () => {
    expect(programWeek('2026-12-07', '2026-12-06')).toBeNull();
    expect(programWeek('2026-12-07', '2026-12-07')).toBe(1);
    expect(programWeek('2026-12-07', '2026-12-13')).toBe(1);
    expect(programWeek('2026-12-07', '2026-12-14')).toBe(2);
  });

  it('gives inclusive week bounds', () => expect(weekBounds('2026-12-07', '2026-12-16')).toEqual({ from: '2026-12-14', to: '2026-12-20' }));
});
