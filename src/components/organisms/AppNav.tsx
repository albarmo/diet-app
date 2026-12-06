import { For, Show, type Component } from 'solid-js';
import { A, useLocation } from '@solidjs/router';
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
/** The nav entry for the current route (ignores the /id locale prefix and a trailing slash). */
export const useActiveLink = () => {
  const location = useLocation();
  return () => {
    const path = location.pathname.replace(/^\/id(?=\/)/, '').replace(/\/$/, '');
    return LINKS.find((l) => l.href === path) ?? LINKS.find((l) => !l.end && path.startsWith(l.href));
  };
};

/** Phone tab bar: four tabs around a raised centre button that opens the weigh-in form. */
const TabBar: Component = () => {
  const active = useActiveLink();
  const [today, weight, food, workout] = MAIN_LINKS;
  const Tab: Component<{ link: Link }> = (p) => (
    <li class="flex-1">
      <A
        href={p.link.href}
        end={p.link.end}
        aria-label={p.link.label()}
        class="group relative flex h-full flex-col items-center justify-center text-muted transition-[color,scale] duration-150 ease-out hover:text-foreground active:scale-[0.92]"
        activeClass="is-active text-primary!"
      >
        <p.link.Icon size={24} stroke-width={1.9} aria-hidden="true" class="group-[.is-active]:[stroke-width:2.4]" />
        {/* Selected tab: colour plus a dot, so state never rests on colour alone. */}
        <span class="absolute bottom-2.5 size-1.5 scale-50 rounded-full bg-primary opacity-0 transition-[scale,opacity] duration-200 ease-out group-[.is-active]:scale-100 group-[.is-active]:opacity-100" />
      </A>
    </li>
  );
  return (
    <nav
      aria-label={t('common.appNav')}
      class="pointer-events-none fixed inset-x-0 bottom-0 z-30 pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] lg:hidden"
    >
      {/* drop-shadow (not box-shadow) follows the notch; the 1px one doubles as a hairline edge in dark mode. */}
      <div class="pointer-events-auto relative mx-auto flex h-[68px] max-w-md [filter:drop-shadow(0_0_1px_var(--color-border))_drop-shadow(0_10px_24px_rgb(0_0_0/0.25))]">
        <ul class="flex flex-1 rounded-l-3xl bg-surface">
          <Tab link={today} />
          <Tab link={food} />
        </ul>
        {/* Notch: a circle of r=36 around the button centre (68, 6), with rounded shoulders. -mx-px hides seams. */}
        <svg aria-hidden="true" viewBox="0 0 136 68" class="-mx-px h-full w-[136px] shrink-0 fill-surface">
          <path d="M0 0H18Q31 0 32.2 10A36 36 0 0 0 103.8 10Q105 0 118 0H136V68H0Z" />
        </svg>
        <ul class="flex flex-1 rounded-r-3xl bg-surface">
          <Tab link={workout} />
          <Tab link={PREF_LINKS[0]} />
        </ul>
        <A
          href="/app/weight?add=1"
          aria-label={t('common.logWeight')}
          aria-current={active() === weight ? 'page' : undefined}
          class="group absolute -top-6 left-1/2 grid size-15 -translate-x-1/2 place-items-center rounded-full bg-primary text-on-primary shadow-[0_6px_16px_color-mix(in_oklab,var(--primary)_35%,transparent)] transition-[scale] duration-150 ease-out active:scale-[0.94]"
        >
          <Scale size={26} stroke-width={2.2} aria-hidden="true" />
          <span class="absolute -bottom-[34px] size-1.5 scale-50 rounded-full bg-primary opacity-0 transition-[scale,opacity] duration-200 ease-out group-aria-[current=page]:scale-100 group-aria-[current=page]:opacity-100" />
        </A>
      </div>
    </nav>
  );
};

const AppNav: Component = () => (
  <>
    <TabBar />

    <aside class="sticky top-2 hidden h-[calc(100dvh-1rem)] w-60 shrink-0 flex-col gap-2 rounded-xl bg-surface-muted p-2 lg:flex">
      <A href="/app" class="flex items-center gap-2.5 rounded-lg p-2 hover:bg-surface/60">
        <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-ink">
          <img src="/brand/logo-mark.svg" alt="" width="22" height="22" class="size-5.5" />
        </span>
        <span class="min-w-0 leading-tight">
          <span class="block font-display text-lg leading-none">ritme<span class="text-lime" aria-hidden="true">.</span></span>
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
