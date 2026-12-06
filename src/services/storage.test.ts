import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS } from './schema';
import { parseBackup, StorageError } from './storage';

const valid = {
  version: 1,
  settings: DEFAULT_SETTINGS,
  weights: [{ id: 'a', date: '2026-12-07', kg: 100, waistCm: 102 }],
  foods: [{ id: 'b', date: '2026-12-07', slot: 'breakfast', name: 'Oatmeal', kcal: 300, proteinG: 12 }],
  workouts: [{ id: 'c', date: '2026-12-07', kind: 'walk', minutes: 35 }],
};

describe('parseBackup', () => {
  it('accepts a valid backup', () => expect(parseBackup(JSON.stringify(valid)).weights[0].kg).toBe(100));

  it('rejects broken JSON', () => expect(() => parseBackup('{oops')).toThrow(new StorageError('invalid-json')));

  it('rejects the wrong shape', () => {
    const bad = { ...valid, foods: [{ ...valid.foods[0], kcal: 'lots' }] };
    expect(() => parseBackup(JSON.stringify(bad))).toThrow(new StorageError('invalid-backup'));
  });

  it('rejects phases out of order', () => {
    const phases = [...DEFAULT_SETTINGS.phases].reverse();
    expect(() => parseBackup(JSON.stringify({ ...valid, settings: { ...DEFAULT_SETTINGS, phases } }))).toThrow(StorageError);
  });
});
