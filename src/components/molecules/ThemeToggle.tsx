import type { Component } from 'solid-js';
import { Moon, Sun } from 'lucide-solid';

import IconButton from '@/components/atoms/IconButton';
import { t } from '@/i18n';
import { setTheme, theme } from '@/lib/theme';

const ThemeToggle: Component = () => (
  <IconButton
    role="switch"
    aria-checked={theme() === 'dark'}
    label={t('common.darkMode')}
    onClick={() => setTheme(theme() === 'dark' ? 'light' : 'dark')}
  >
    {theme() === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
  </IconButton>
);

export default ThemeToggle;
