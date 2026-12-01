import { describe, expect, it } from 'vitest';
import { localeOf, localizedPath } from './paths';

describe('language URLs', () => {
  it.each(['/', '/login', '/dashboard'])('round-trips %s', page => {
    const id = localizedPath(page, 'id');
    expect(localeOf(id)).toBe('id');
    expect(localizedPath(id + '/', 'en')).toBe(page);
    expect(localizedPath(id, 'id')).toBe(id);
  });

  it('only treats a complete id segment as the language prefix', () => {
    expect(localeOf('/ideas')).toBe('en');
    expect(localizedPath('/ideas', 'id')).toBe('/id/ideas');
  });
});
