import { expect, it, vi } from 'vitest';

// The i18n module reads the locale from the page URL when it loads.
vi.hoisted(() => {
  vi.stubGlobal('window', { location: { pathname: '/id/app' } });
  vi.stubGlobal('document', { documentElement: {} });
});

import { DEFAULT_SETTINGS, MEAL_SLOTS, type MealSlot } from '@/services/schema';
import { mealTargets } from './calc';
import { addDays } from './dates';
import { menuFor, menusFor } from './menus';

const start = '2026-12-07';
const list = menusFor('lunch').map((m) => m.name);
const pick = (menu: number) => [{ id: 'a', date: start, slot: 'lunch' as const, menu }];

it('rotates daily from the program start', () => {
  expect(menuFor('lunch', start, start, [])).toBe(list[0]);
  expect(menuFor('lunch', start, '2026-12-08', [])).toBe(list[1]);
});

it('uses the picked menu on its own date and slot only', () => {
  expect(menuFor('lunch', start, start, pick(3))).toBe(list[3]);
  expect(menuFor('lunch', start, '2026-12-08', pick(3))).toBe(list[1]);
  expect(menuFor('breakfast', start, start, pick(3))).toBe(menusFor('breakfast')[0].name);
});

it('falls back to the rotation when the picked menu no longer exists', () => expect(menuFor('lunch', start, start, pick(99))).toBe(list[0]));

it.each<[string, MealSlot[]]>([
  ['four meals', DEFAULT_SETTINGS.meals],
  ['all five meals', [...MEAL_SLOTS]],
  ['three meals', ['breakfast', 'lunch', 'dinner']],
])('portions meet the target in every phase: %s', (_, meals) => {
  for (const week of [0, 12, 26])
    for (const target of mealTargets({ ...DEFAULT_SETTINGS, startDate: start, meals }, addDays(start, week * 7))!)
      for (const m of menusFor(target.slot, target.kcal)) {
        const label = `${m.name} at ${target.kcal} kcal: ${m.portions} = ${m.kcal} kcal, ${m.proteinG}/${target.proteinG} g`;
        expect(Math.abs(m.kcal - target.kcal) / target.kcal, label).toBeLessThanOrEqual(0.1);
        expect(m.proteinG / target.proteinG, label).toBeGreaterThanOrEqual(0.9);
      }
});

// Stored as a food entry's name, which the schema caps at 80 characters.
it('keeps names unique per slot and short enough to store', () => {
  for (const slot of MEAL_SLOTS) {
    const names = menusFor(slot).map((m) => m.name);
    expect(new Set(names).size).toBe(names.length);
    expect(Math.max(...names.map((n) => n.length))).toBeLessThanOrEqual(80);
  }
});
