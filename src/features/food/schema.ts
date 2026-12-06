import { z } from 'zod';

import { decimal, integer, isoDate, MEAL_SLOTS } from '@/services/schema';

export const foodForm = z.object({
  date: isoDate,
  slot: z.enum(MEAL_SLOTS),
  name: z.string().trim().min(1, { error: 'common.errors.required' }).max(80),
  kcal: integer(0, 6000),
  proteinG: decimal(0, 400),
});
