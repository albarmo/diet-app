import { For, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { Footprints, House, Scale, Settings, Utensils } from 'lucide-solid';

import Logo from '@/components/atoms/Logo';
import LanguageSwitch from '@/components/molecules/LanguageSwitch';
import ThemeToggle from '@/components/molecules/ThemeToggle';
import { t } from '@/i18n';

const LINKS = [
  { href: '/app', label: () => t('common.navToday'), Icon: House, end: true },
  { href: '/app/weight', label: () => t('common.navWeight'), Icon: Scale },
  { href: '/app/food', label: () => t('common.navFood'), Icon: Utensils },
  { href: '/app/workout', label: () => t('common.navWorkout'), Icon: Footprints },
  { href: '/app/settings', label: () => t('common.navSettings'), Icon: Settings },
];

// Bottom tab bar on mobile, left sidebar from 1024px.
const AppNav: Component = () => (
  <nav
    aria-label={t('common.appNav')}
    class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:inset-y-0 lg:right-auto lg:flex lg:w-60 lg:flex-col lg:border-t-0 lg:border-r lg:bg-surface lg:p-4"
  >
    <A href="/" class="mb-8 hidden rounded-full px-2 py-2 lg:block">
      <Logo />
    </A>
    <ul class="grid grid-cols-5 lg:flex lg:flex-col lg:gap-1">
      <For each={LINKS}>
        {(link) => (
          <li>
            <A
              href={link.href}
              end={link.end}
              class="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-muted transition hover:text-foreground lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-md lg:px-4 lg:text-sm"
              activeClass="text-primary! lg:bg-surface-muted lg:shadow-[inset_3px_0_0_var(--primary)]"
            >
              <link.Icon size={22} stroke-width={1.9} aria-hidden="true" />
              {link.label()}
            </A>
          </li>
        )}
      </For>
    </ul>
    <div class="mt-auto hidden items-center gap-1 lg:flex">
      <LanguageSwitch />
      <ThemeToggle />
    </div>
  </nav>
);

export default AppNav;
