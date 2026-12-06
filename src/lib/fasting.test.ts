import { describe, expect, it } from 'vitest';

import type { FastEntry } from '@/services/schema';
import { fastHours, fastStreak, mealTimes, windowState } from './fasting';

const f168 = { method: '16:8', opensAt: '10:00' } as const;
const at = (iso: string) => new Date(iso); // local time

describe('windowState', () => {
  it('is fasting before the window opens, counting from last night', () => {
    const s = windowState(f168, at('2026-12-07T08:00'));
    expect(s.eating).toBe(false);
    expect(s.since).toEqual(at('2026-12-06T18:00'));
    expect(s.until).toEqual(at('2026-12-07T10:00'));
    expect(s.progress).toBeCloseTo(14 / 16);
  });

  it('is eating inside the window', () => {
    const s = windowState(f168, at('2026-12-07T12:00'));
    expect(s.eating).toBe(true);
    expect(s.until).toEqual(at('2026-12-07T18:00'));
    expect(s.progress).toBeCloseTo(2 / 8);
  });

  it('is fasting after the window closes, until tomorrow', () => {
    const s = windowState(f168, at('2026-12-07T20:00'));
    expect(s.eating).toBe(false);
    expect(s.until).toEqual(at('2026-12-08T10:00'));
  });

  it('handles a window that runs past midnight', () => {
    const late = { method: '14:10', opensAt: '18:00' } as const; // closes 04:00
    expect(windowState(late, at('2026-12-07T02:00')).eating).toBe(true);
    expect(windowState(late, at('2026-12-07T05:00')).until).toEqual(at('2026-12-07T18:00'));
  });
});

const fast = (date: string, from: string, to?: string): FastEntry => ({
  id: date + from,
  date,
  startedAt: at(`${date}T${from}`).toISOString(),
  endedAt: to ? at(to).toISOString() : undefined,
});

describe('fasts', () => {
  it('measures open and finished fasts', () => {
    expect(fastHours(fast('2026-12-06', '20:00', '2026-12-07T12:30'), new Date())).toBeCloseTo(16.5);
    expect(fastHours(fast('2026-12-06', '20:00'), at('2026-12-07T08:00'))).toBeCloseTo(12);
  });

  it('counts a streak of days that reached the target', () => {
    const list = [
      fast('2026-12-03', '20:00', '2026-12-04T12:00'), // 16 h
      fast('2026-12-04', '20:00', '2026-12-05T10:00'), // 14 h: short, breaks the streak
      fast('2026-12-05', '19:00', '2026-12-06T11:00'),
      fast('2026-12-06', '18:00', '2026-12-07T10:00'),
      fast('2026-12-07', '18:00'), // still running
    ];
    expect(fastStreak(list, 16, '2026-12-07')).toBe(2);
    expect(fastStreak(list, 14, '2026-12-07')).toBe(4);
    expect(fastStreak(list, 16, '2026-12-09')).toBe(0);
  });
});

describe('mealTimes', () => {
  it('spreads meals from opening to an hour before closing', () => {
    expect(mealTimes(f168, 4)).toEqual(['10:00', '12:15', '14:45', '17:00']);
    expect(mealTimes({ method: '14:10', opensAt: '08:30' }, 1)).toEqual(['08:30']);
  });
});
