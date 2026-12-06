import { describe, expect, it } from 'vitest';

import { sessionMinutes, sessionSteps, strengthRoutine } from './exercises';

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

describe('guided session', () => {
  const steps = sessionSteps(0);
  const moves = steps.filter((s) => s.type === 'move');

  it('warms up, runs every set, then cools down', () => {
    expect(steps.slice(0, 3).map((s) => s.section)).toEqual(['warmup', 'warmup', 'warmup']);
    expect(moves.filter((s) => s.section === 'main')).toHaveLength(15); // 5 exercises × 3 sets
    expect(steps.slice(-2).map((s) => s.section)).toEqual(['cooldown', 'cooldown']);
  });

  it('rests between sets but never after the last one', () => {
    const main = steps.filter((s) => s.section === 'main');
    expect(main.filter((s) => s.type === 'rest')).toHaveLength(14);
    expect(main.at(-1)?.type).toBe('move');
    expect(main.every((s, i) => s.type === 'move' || main[i - 1]?.type === 'move')).toBe(true);
  });

  it('estimates a session length in minutes', () => expect(sessionMinutes(steps)).toBeGreaterThan(15));
});
