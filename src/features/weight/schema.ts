import { z } from 'zod';

import { decimal, isoDate, optionalDecimal } from '@/services/schema';

export const weightForm = z.object({ date: isoDate, kg: decimal(30, 300), waistCm: optionalDecimal(40, 250) });
