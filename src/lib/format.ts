import { locale } from '@/i18n';
import { parseISODate } from './dates';

const tag = locale === 'id' ? 'id-ID' : 'en-US';

/** Locale number: 99,3 / 1.900 in Indonesian, 99.3 / 1,900 in English. */
export const num = (n: number, digits = 0) =>
  new Intl.NumberFormat(tag, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

/** Difference with its sign: +0,4 / −1,2. */
export const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(n), 1)}`;

export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Intl.DateTimeFormat(tag, opts).format(parseISODate(iso));

/** Clock time of a timestamp: 06.05 in Indonesian, 6:05 AM in English. */
export const formatTime = (iso: string) => new Intl.DateTimeFormat(tag, { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

/** Value as typed into a form field, in the user's decimal style. */
export const inputNum = (n: number | undefined) => (n === undefined ? '' : String(n).replace('.', locale === 'id' ? ',' : '.'));
