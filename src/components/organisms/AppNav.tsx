import { For, Show, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { Footprints, House, Scale, Settings, Utensils } from 'lucide-solid';

import { t } from '@/i18n';
import { dayStatus, lastWeek } from '@/lib/calc';
import { today } from '@/lib/dates';
import { formatDate } from '@/lib/format';
import { useSettings } from '@/services/queries';

export const MAIN_LINKS = [
  { href: '/app', label: () => t('common.navToday'), Icon: House, end: true },
  { href: '/app/weight', label: () => t('common.navWeight'), Icon: Scale },
  { href: '/app/food', label: () => t('common.navFood'), Icon: Utensils },
  { href: '/app/workout', label: () => t('common.navWorkout'), Icon: Footprints },
];
export const PREF_LINKS = [{ href: '/app/settings', label: () => t('common.navSettings'), Icon: Settings, end: false }];
export const LINKS = [...MAIN_LINKS, ...PREF_LINKS];

type Link = (typeof LINKS)[number];

const SideLink: Component<{ link: Link }> = (props) => (
  <li>
    <A
      href={props.link.href}
      end={props.link.end}
      class="group flex h-9 items-center gap-2.5 rounded-md px-2 text-sm font-medium text-muted transition hover:bg-surface-muted hover:text-foreground"
      activeClass="is-active bg-surface-muted text-foreground! font-semibold"
    >
      <props.link.Icon size={18} stroke-width={1.9} aria-hidden="true" class="group-[.is-active]:text-primary" />
      {props.link.label()}
    </A>
  </li>
);

const SideGroup: Component<{ label: string; links: Link[] }> = (props) => (
  <div>
    <p class="px-2 pt-1 pb-1.5 text-[11px] font-semibold tracking-wider text-muted uppercase">{props.label}</p>
    <ul class="flex flex-col gap-0.5">
      <For each={props.links}>{(link) => <SideLink link={link} />}</For>
    </ul>
  </div>
);

/** Program progress: a ring of weeks done, in the spot the reference uses for plan credits. */
const ProgramCard: Component = () => {
  const settings = useSettings();
  const R = 15;
  const C = 2 * Math.PI * R;
  return (
    <Show when={settings.data} keyed>
      {(s) => {
        const total = lastWeek(s);
        const day = () => dayStatus(s, today());
        const done = () => (day().status === 'before' ? 0 : Math.min(day().week ?? 0, total));
        return (
          <div class="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
            <svg viewBox="0 0 40 40" class="size-10 shrink-0 -rotate-90" aria-hidden="true">
              <circle cx="20" cy="20" r={R} fill="none" stroke-width="5" class="stroke-surface-muted" />
              <circle cx="20" cy="20" r={R} fill="none" stroke-width="5" stroke-linecap="round" class="stroke-primary" stroke-dasharray={`${(done() / total) * C} ${C}`} />
            </svg>
            <div class="min-w-0 text-sm">
              <p class="text-muted">{day().status === 'active' ? t('common.phase', { n: (day() as { phaseIndex: number }).phaseIndex + 1 }) : day().status === 'before' ? t('common.beforeStart') : t('common.maintenance')}</p>
              <p class="tabular font-semibold">
                {day().status === 'before' ? t('common.startsOn', { date: formatDate(s.startDate) }) : t('common.weekOf', { n: done(), total })}
              </p>
            </div>
          </div>
        );
      }}
    </Show>
  );
};

// Bottom tab bar on mobile; from 1024px a grouped sidebar (brand, menu card, progress card).
const AppNav: Component = () => (
  <>
    <nav
      aria-label={t('common.appNav')}
      class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul class="grid grid-cols-5">
        <For each={LINKS}>
          {(link) => (
            <li>
              <A
                href={link.href}
                end={link.end}
                class="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-muted transition hover:text-foreground"
                activeClass="text-primary!"
              >
                <link.Icon size={22} stroke-width={1.9} aria-hidden="true" />
                {link.label()}
              </A>
            </li>
          )}
        </For>
      </ul>
    </nav>

    <aside class="sticky top-2 hidden h-[calc(100dvh-1rem)] w-60 shrink-0 flex-col gap-2 rounded-xl bg-surface-muted p-2 lg:flex">
      <A href="/app" class="flex items-center gap-2.5 rounded-lg p-2 hover:bg-surface/60">
        <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-navy">
          <img src="/brand/logo-mark.svg" alt="" width="22" height="22" class="size-5.5" />
        </span>
        <span class="min-w-0 leading-tight">
          <span class="block font-display text-lg leading-none">ritme<span class="text-scarlet" aria-hidden="true">.</span></span>
          <span class="block text-xs text-muted">{t('common.programName')}</span>
        </span>
      </A>
      <nav aria-label={t('common.appNav')} class="flex flex-col gap-4 rounded-xl border border-border bg-surface p-2">
        <SideGroup label={t('common.mainMenu')} links={MAIN_LINKS} />
        <SideGroup label={t('common.preferences')} links={PREF_LINKS} />
      </nav>
      <div class="mt-auto">
        <ProgramCard />
      </div>
    </aside>
  </>
);

export default AppNav;
