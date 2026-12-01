import type { Component } from 'solid-js';

import Button from '@/components/atoms/Button';
import { t } from '@/i18n';
import { setTheme, theme } from '@/lib/theme';

const ThemeToggle: Component = () => (
  <Button
    variant="ghost"
    role="switch"
    aria-checked={theme() === 'dark'}
    aria-label={t('common.darkMode')}
    onClick={() => setTheme(theme() === 'dark' ? 'light' : 'dark')}
  >
    <span aria-hidden="true">{theme() === 'dark' ? '☾' : '☀'}</span>
  </Button>
);

export default ThemeToggle;
