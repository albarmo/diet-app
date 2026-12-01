import { Show, type Component } from 'solid-js';
import { A } from '@solidjs/router';

import LanguageSwitch from '@/components/molecules/LanguageSwitch';
import ThemeToggle from '@/components/molecules/ThemeToggle';
import { t } from '@/i18n';
import { auth } from '@/store/auth';

const link = 'text-muted hover:text-foreground';

const Navbar: Component = () => (
  <header class="border-b border-border">
    <div class="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
      <A href="/" class="font-bold">{t('common.brand')}</A>
      <nav aria-label={t('common.nav')} class="flex flex-1 gap-4">
        <A href="/" end class={link} activeClass="text-foreground!">{t('common.home')}</A>
        <Show
          when={auth.isAuthenticated()}
          fallback={<A href="/login" class={link} activeClass="text-foreground!">{t('common.login')}</A>}
        >
          <A href="/dashboard" class={link} activeClass="text-foreground!">{t('common.dashboard')}</A>
        </Show>
      </nav>
      <LanguageSwitch />
      <ThemeToggle />
    </div>
  </header>
);

export default Navbar;
