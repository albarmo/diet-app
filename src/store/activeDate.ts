import { createSignal } from 'solid-js';

import { today } from '@/lib/dates';

// The day every app page is looking at; shared so switching pages keeps the same date.
const [activeDate, setActiveDate] = createSignal(today());

export { activeDate, setActiveDate };
