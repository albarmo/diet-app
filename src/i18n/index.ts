import { flatten, resolveTemplate, translator } from '@solid-primitives/i18n';
import commonEn from './en';
import commonId from './id';
import todayEn from '@/features/today/i18n/en';
import todayId from '@/features/today/i18n/id';
import weightEn from '@/features/weight/i18n/en';
import weightId from '@/features/weight/i18n/id';
import foodEn from '@/features/food/i18n/en';
import foodId from '@/features/food/i18n/id';
import workoutEn from '@/features/workout/i18n/en';
import workoutId from '@/features/workout/i18n/id';
import settingsEn from '@/features/settings/i18n/en';
import settingsId from '@/features/settings/i18n/id';
import { localeOf } from './paths';

// Register each feature's dictionary under its own namespace: t('weight.title'), t('food.add').
export const locale = localeOf(window.location.pathname);
// Screen readers pick their voice from this; index.html ships "en".
document.documentElement.lang = locale;
const dictionary = flatten(locale === 'id'
  ? { common: commonId, today: todayId, weight: weightId, food: foodId, workout: workoutId, settings: settingsId }
  : { common: commonEn, today: todayEn, weight: weightEn, food: foodEn, workout: workoutEn, settings: settingsEn });

export const t = translator(() => dictionary, resolveTemplate);

/** For keys built at runtime (meal slots, workout kinds, schema error keys). Falls back to the key itself. */
export const tk = (key: string, args?: Record<string, string | number>) =>
  (t(key as Parameters<typeof t>[0], args as never) as string | undefined) ?? key;
