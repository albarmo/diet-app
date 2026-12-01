export type Locale = 'en' | 'id';

export const localeOf = (pathname: string): Locale => /^\/id(?:\/|$)/.test(pathname) ? 'id' : 'en';

export function pagePath(pathname: string) {
  return pathname.replace(/^\/id(?=\/|$)/, '').replace(/\/+$/, '') || '/';
}

export function localizedPath(pathname: string, locale: Locale) {
  const page = pagePath(pathname);
  return locale === 'en' ? page : page === '/' ? '/id' : `/id${page}`;
}
