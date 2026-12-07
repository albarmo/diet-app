import { z } from 'zod';

import { decimal } from '@/services/schema';

export const WEIGHT_MIN = 30;
export const WEIGHT_MAX = 300;

export const weightForm = z.object({ kg: decimal(WEIGHT_MIN, WEIGHT_MAX) });
