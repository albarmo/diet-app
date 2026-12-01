import { flatten, resolveTemplate, translator } from '@solid-primitives/i18n';
import commonEn from './en';
import commonId from './id';
import homeEn from '@/features/home/i18n/en';
import homeId from '@/features/home/i18n/id';
import authEn from '@/features/auth/i18n/en';
import authId from '@/features/auth/i18n/id';
import { localeOf } from './paths';

// Register each feature's dictionary under its own namespace: t('home.title'), t('auth.email').
export const locale = localeOf(window.location.pathname);
const dictionary = flatten(locale === 'id'
  ? { common: commonId, home: homeId, auth: authId }
  : { common: commonEn, home: homeEn, auth: authEn });

export const t = translator(() => dictionary, resolveTemplate);
