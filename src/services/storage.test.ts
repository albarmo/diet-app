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

  it('fills in fasting and menu picks for backups made before they existed', () => {
    const { fasting: _, ...settings } = DEFAULT_SETTINGS;
    const data = parseBackup(JSON.stringify({ ...valid, settings }));
    expect(data.fasts).toEqual([]);
    expect(data.picks).toEqual([]);
    expect(data.settings.fasting.method).toBe('off');
  });

  it('accepts a GPS-recorded workout', () => {
    const track = { startedAt: '2026-12-07T06:00:00.000Z', distanceM: 2010, movingS: 900, elapsedS: 960, route: '_p~iF~ps|U_ulLnnqC', splitsS: [450, 440] };
    const data = parseBackup(JSON.stringify({ ...valid, workouts: [{ ...valid.workouts[0], track }] }));
    expect(data.workouts[0].track?.distanceM).toBe(2010);
  });

  it('rejects broken JSON', () => expect(() => parseBackup('{oops')).toThrow(new StorageError('invalid-json')));

  it('rejects the wrong shape', () => {
    const bad = { ...valid, foods: [{ ...valid.foods[0], kcal: 'lots' }] };
    expect(() => parseBackup(JSON.stringify(bad))).toThrow(new StorageError('invalid-backup'));
  });

  it('gives older data without a meals list the default meals', () => {
    const { meals: _, ...old } = DEFAULT_SETTINGS;
    expect(parseBackup(JSON.stringify({ ...valid, settings: old })).settings.meals).toEqual(['breakfast', 'snack_am', 'lunch', 'snack_pm']);
  });

  it('rejects phases out of order', () => {
    const phases = [...DEFAULT_SETTINGS.phases].reverse();
    expect(() => parseBackup(JSON.stringify({ ...valid, settings: { ...DEFAULT_SETTINGS, phases } }))).toThrow(StorageError);
  });
});
