import type { Component } from 'solid-js';
import { A, useLocation } from '@solidjs/router';
import { ChevronRight } from 'lucide-solid';

import LanguageSwitch from '@/components/molecules/LanguageSwitch';
import ThemeToggle from '@/components/molecules/ThemeToggle';
import { t } from '@/i18n';
import { LINKS } from './AppNav';

// Desktop-only bar above the content panel: breadcrumb left, display preferences right.
const TopBar: Component = () => {
  const location = useLocation();
  const current = () => {
    const path = location.pathname.replace(/^\/id(?=\/)/, '').replace(/\/$/, '');
    return LINKS.find((l) => l.href === path) ?? LINKS.find((l) => !l.end && path.startsWith(l.href));
  };
  return (
    <header class="hidden h-14 shrink-0 items-center gap-2 px-3 lg:flex">
      <nav aria-label={t('common.breadcrumb')} class="mr-auto">
        <ol class="flex items-center gap-1.5 text-sm">
          <li>
            <A href="/app" class="text-muted hover:text-foreground">ritme</A>
          </li>
          <li aria-hidden="true" class="text-muted">
            <ChevronRight size={14} />
          </li>
          <li aria-current="page" class="font-semibold">{current()?.label()}</li>
        </ol>
      </nav>
      <LanguageSwitch />
      <span class="mx-1 h-5 w-px bg-border" aria-hidden="true" />
      <ThemeToggle />
    </header>
  );
};

export default TopBar;
