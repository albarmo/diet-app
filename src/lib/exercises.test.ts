import { describe, expect, it } from 'vitest';

import { strengthRoutine } from './exercises';

describe('strength routine', () => {
  it('includes push ups and sit ups in every phase', () => {
    for (const i of [0, 1, 2]) expect(strengthRoutine(i).map((x) => x.key)).toEqual(expect.arrayContaining(['pushup', 'situp']));
  });
  it('grows push ups phase by phase and reuses the last routine', () => {
    const push = (i: number) => strengthRoutine(i).find((x) => x.key === 'pushup')!;
    expect(push(0).sets * push(0).reps!).toBeLessThan(push(2).sets * push(2).reps!);
    expect(strengthRoutine(7)).toBe(strengthRoutine(2));
  });
});
