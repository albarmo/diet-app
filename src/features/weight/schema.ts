import { z } from 'zod';

import { decimal } from '@/services/schema';

export const weightForm = z.object({ kg: decimal(30, 300) });
