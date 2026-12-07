// Bodyweight strength routine per phase: no equipment, done at home. Volume grows phase by phase.

export type ExerciseKey = 'pushup' | 'situp' | 'squat' | 'glute_bridge' | 'plank' | 'lunge' | 'superman' | 'mountain_climber';
export type Exercise = { key: ExerciseKey; sets: number; reps?: number; seconds?: number; perSide?: boolean };

export const ROUTINES: Exercise[][] = [
  // Phase 1: foundation (push ups from the knees are fine).
  [
    { key: 'pushup', sets: 3, reps: 8 },
    { key: 'situp', sets: 3, reps: 12 },
    { key: 'squat', sets: 3, reps: 12 },
    { key: 'glute_bridge', sets: 3, reps: 12 },
    { key: 'plank', sets: 3, seconds: 20 },
  ],
  // Phase 2: more reps, add lunges and back work.
  [
    { key: 'pushup', sets: 3, reps: 10 },
    { key: 'situp', sets: 3, reps: 15 },
    { key: 'squat', sets: 3, reps: 15 },
    { key: 'lunge', sets: 3, reps: 10, perSide: true },
    { key: 'superman', sets: 3, reps: 12 },
    { key: 'plank', sets: 3, seconds: 30 },
  ],
  // Phase 3: keep the muscle; one more set and a conditioning move.
  [
    { key: 'pushup', sets: 4, reps: 12 },
    { key: 'situp', sets: 4, reps: 15 },
    { key: 'squat', sets: 4, reps: 15 },
    { key: 'lunge', sets: 3, reps: 12, perSide: true },
    { key: 'mountain_climber', sets: 3, reps: 20 },
    { key: 'plank', sets: 3, seconds: 45 },
  ],
];

/** The strength routine for a phase; phases past the third reuse the last routine. */
export const strengthRoutine = (phaseIndex: number) => ROUTINES[Math.min(Math.max(phaseIndex, 0), ROUTINES.length - 1)];

/** Every main move once: the phase's routine first, then the moves from other phases at their own dose. */
export const mainMoves = (phaseIndex: number) =>
  [...strengthRoutine(phaseIndex), ...ROUTINES.flat()].filter((x, i, all) => all.findIndex((y) => y.key === x.key) === i);

// --- Guided session ---------------------------------------------------------------------------

export type Section = 'warmup' | 'main' | 'cooldown';
export type MoveKey = ExerciseKey | 'march' | 'arm_circles' | 'hip_circles' | 'hamstring_stretch' | 'chest_stretch';
export type Step =
  | { type: 'move'; section: Section; key: MoveKey; reps?: number; seconds?: number; perSide?: boolean; set: number; sets: number }
  | { type: 'rest'; section: 'main'; seconds: number; next: MoveKey };

export const SECTIONS: Section[] = ['warmup', 'main', 'cooldown'];
const WARMUP: MoveKey[] = ['march', 'arm_circles', 'hip_circles'];
const COOLDOWN: MoveKey[] = ['hamstring_stretch', 'chest_stretch'];
const EASY_S = 30; // each warm-up and cool-down move
export const REST_S = 45; // the plan note says 30–60 s between sets
const SECONDS_PER_REP = 3;

/** Every set of these exercises, with rests between them. */
export const mainSteps = (routine: Exercise[]): Step[] =>
  routine.flatMap((x, i) =>
    Array.from({ length: x.sets }, (_, s): Step[] => {
      const move: Step = { type: 'move', section: 'main', key: x.key, reps: x.reps, seconds: x.seconds, perSide: x.perSide, set: s + 1, sets: x.sets };
      const next = s + 1 < x.sets ? x.key : routine[i + 1]?.key;
      return next ? [move, { type: 'rest', section: 'main', seconds: REST_S, next }] : [move];
    }).flat(),
  );

/** Warm-up, the phase routine, then cool-down. */
export function sessionSteps(phaseIndex: number): Step[] {
  const easy = (section: Section) => (key: MoveKey): Step => ({ type: 'move', section, key, seconds: EASY_S, set: 1, sets: 1 });
  return [...WARMUP.map(easy('warmup')), ...mainSteps(strengthRoutine(phaseIndex)), ...COOLDOWN.map(easy('cooldown'))];
}

/** Rough length of a session in minutes, for the detail page. */
export const sessionMinutes = (steps: Step[]) =>
  Math.round(
    steps.reduce((n, s) => n + (s.seconds ?? (s.type === 'move' ? (s.reps ?? 0) * SECONDS_PER_REP * (s.perSide ? 2 : 1) : 0)), 0) / 60,
  );
