import { z } from 'zod';

import { integer, isoDate, optionalInteger, WORKOUT_KINDS } from '@/services/schema';

export const workoutForm = z.object({
  date: isoDate,
  kind: z.enum(WORKOUT_KINDS),
  minutes: integer(1, 600),
  steps: optionalInteger(0, 200_000),
  note: z.string().trim().max(200).transform((v) => v || undefined),
});
