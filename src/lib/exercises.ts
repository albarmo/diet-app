// Bodyweight strength routine per phase: no equipment, done at home. Volume grows phase by phase.

export type ExerciseKey = 'pushup' | 'situp' | 'squat' | 'glute_bridge' | 'plank' | 'lunge' | 'superman' | 'mountain_climber';
export type Exercise = { key: ExerciseKey; sets: number; reps?: number; seconds?: number; perSide?: boolean };

const ROUTINES: Exercise[][] = [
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
