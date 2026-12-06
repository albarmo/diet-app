import { z } from 'zod';

import { decimal, integer, isoDate, optionalDecimal } from '@/services/schema';

export const targetsForm = z.object({
  startKg: decimal(30, 300),
  startDate: isoDate,
  heightCm: optionalDecimal(100, 250),
  proteinG: decimal(20, 400),
});

export const phasesForm = z.object({
  phases: z.array(z.object({ endWeek: integer(1, 104), endKg: decimal(30, 300), kcal: integer(800, 6000) })),
});
