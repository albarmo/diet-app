import type { Component } from 'solid-js';
import { A } from '@solidjs/router';

import { buttonClass } from '@/components/atoms/Button';
import Logo from '@/components/atoms/Logo';
import LanguageSwitch from '@/components/molecules/LanguageSwitch';
import ThemeToggle from '@/components/molecules/ThemeToggle';
import { t } from '@/i18n';

const Navbar: Component = () => (
  <header class="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur">
    <div class="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:px-6">
      <A href="/" class="mr-auto rounded-full" aria-label={t('common.brand')}>
        <Logo />
      </A>
      <nav aria-label={t('common.nav')} class="hidden items-center sm:flex">
        <a href="#program" class="px-3 py-2 text-sm font-semibold text-muted underline-offset-[10px] hover:text-foreground hover:underline hover:decoration-scarlet hover:decoration-2">{t('common.navProgram')}</a>
      </nav>
      <LanguageSwitch />
      <ThemeToggle />
      <A href="/app" class={buttonClass('primary', 'px-4 text-sm max-sm:hidden')}>{t('common.openApp')}</A>
    </div>
  </header>
);

export default Navbar;
