import { createSignal } from 'solid-js';

export type Theme = 'light' | 'dark';

const COLORS: Record<Theme, string> = { light: '#f8fafc', dark: '#0b1622' };

const [theme, setSignal] = createSignal<Theme>(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

const apply = (next: Theme) => {
  setSignal(next);
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[next]);
};

export const setTheme = (next: Theme) => {
  apply(next);
  try {
    localStorage.setItem('theme', next);
  } catch {
  }
};

apply(theme());

export { theme };
