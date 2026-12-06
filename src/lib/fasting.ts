import type { FastEntry, Settings } from '@/services/schema';
import { addDays, parseISODate, toISODate } from './dates';

type Fasting = Settings['fasting'];
type On = Exclude<Fasting['method'], 'off'>;

const HOUR = 3_600_000;

/** Hours of eating per day for a method ("16:8" -> 8). */
export const eatingHours = (method: On) => Number(method.split(':')[1]);
/** The fast each method aims for ("16:8" -> 16). */
export const fastingHours = (method: On) => Number(method.split(':')[0]);

/** Eating window that opens on a local date; it may close after midnight. */
export const eatingWindow = (f: Fasting & { method: On }, date: string) => {
  const [h, m] = f.opensAt.split(':').map(Number);
  const opens = parseISODate(date);
  opens.setHours(h, m, 0, 0);
  return { opens, closes: new Date(opens.getTime() + eatingHours(f.method) * HOUR) };
};

export type WindowState = { eating: boolean; since: Date; until: Date; progress: number };

/** Whether `now` is inside an eating window, when that phase began and ends, and how far along it is. */
export const windowState = (f: Fasting & { method: On }, now: Date): WindowState => {
  const day = toISODate(now);
  const [prev, cur, next] = [-1, 0, 1].map((d) => eatingWindow(f, addDays(day, d)));
  const inside = [prev, cur].find((w) => now >= w.opens && now < w.closes);
  const phase = inside
    ? { eating: true, since: inside.opens, until: inside.closes }
    : now < cur.opens
      ? { eating: false, since: prev.closes, until: cur.opens }
      : { eating: false, since: cur.closes, until: next.opens };
  const progress = (now.getTime() - phase.since.getTime()) / (phase.until.getTime() - phase.since.getTime());
  return { ...phase, progress };
};

/** Length of a fast in hours; an open fast runs until `now`. */
export const fastHours = (fast: FastEntry, now: Date) =>
  ((fast.endedAt ? Date.parse(fast.endedAt) : now.getTime()) - Date.parse(fast.startedAt)) / HOUR;

/**
 * Days in a row, up to today, with a finished fast of at least `targetH` hours that started that day.
 * Today without one yet doesn't break the streak: it counts from yesterday.
 */
export const fastStreak = (fasts: FastEntry[], targetH: number, today: string) => {
  const hit = new Set(fasts.filter((f) => f.endedAt && fastHours(f, new Date()) >= targetH).map((f) => f.date));
  let day = hit.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (hit.has(day)) [n, day] = [n + 1, addDays(day, -1)];
  return n;
};

/** Suggested meal times, spread from the window opening to an hour before it closes, on 15 minutes. */
export const mealTimes = (f: Fasting & { method: On }, count: number) => {
  const span = (eatingHours(f.method) - 1) * 60;
  const [h, m] = f.opensAt.split(':').map(Number);
  return Array.from({ length: count }, (_, i) => {
    const min = h * 60 + m + Math.round((count > 1 ? (span * i) / (count - 1) : 0) / 15) * 15;
    return `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
  });
};
