// Dates are stored as local `YYYY-MM-DD` strings so an entry never shifts a day across time zones.
const pad = (n: number) => String(n).padStart(2, '0');

export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const today = () => toISODate(new Date());

export const parseISODate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (iso: string, days: number) => {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

export const daysBetween = (from: string, to: string) =>
  Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / 86_400_000);

/**
 * Program week for a date: the start day through day 6 is week 1 (heading to the week-1 weigh-in
 * on start + 7 days, as in the CSV plan). Null before the program starts.
 */
export const programWeek = (start: string, date: string) => {
  const days = daysBetween(start, date);
  return days < 0 ? null : Math.floor(days / 7) + 1;
};

/** First and last day (inclusive) of the program week that contains `date`. */
export const weekBounds = (start: string, date: string) => {
  const from = addDays(start, Math.floor(daysBetween(start, date) / 7) * 7);
  return { from, to: addDays(from, 6) };
};
