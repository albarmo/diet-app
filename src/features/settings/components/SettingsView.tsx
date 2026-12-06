import { createSignal, For, Show, type Component, type JSX } from 'solid-js';
import { A } from '@solidjs/router';
import { Archive, ChevronRight, Flag, Languages, Moon, Search, Timer, Utensils } from 'lucide-solid';

import Switch from '@/components/atoms/Switch';
import PageHeader from '@/components/molecules/PageHeader';
import { locale, t } from '@/i18n';
import { dayStatus, goalKg } from '@/lib/calc';
import { today } from '@/lib/dates';
import { formatDate, formatTime, num } from '@/lib/format';
import { setTheme, theme } from '@/lib/theme';
import { useSettings } from '@/services/queries';
import type { Settings } from '@/services/schema';

export const LANGUAGE_NAMES = { en: 'English', id: 'Bahasa Indonesia' } as const;
export const groupClass = 'divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border';

type Item = { label: string; row: () => JSX.Element };

const Chevron = () => <ChevronRight size={18} class="shrink-0 text-muted" aria-hidden="true" />;

/** A row that opens a settings sub-page: icon, label, current value, chevron. */
const LinkRow: Component<{ href: string; label: string; value?: string; Icon: typeof Flag }> = (props) => (
  <A href={props.href} class="flex min-h-14 items-center gap-3 px-4 transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted">
    <props.Icon size={20} class="shrink-0 text-muted" aria-hidden="true" />
    <span class="min-w-0 flex-1 font-medium">{props.label}</span>
    <Show when={props.value}>
      <span class="shrink-0 text-sm text-muted">{props.value}</span>
    </Show>
    <Chevron />
  </A>
);

const phaseSummary = (s: Settings) => {
  const d = dayStatus(s, today());
  if (d.status === 'maintenance') return t('common.maintenance');
  const i = d.status === 'active' ? d.phaseIndex : 0;
  return t('settings.phaseSummary', { phase: t('settings.phaseLabel', { n: i + 1 }), kcal: num(s.phases[i].kcal) });
};

/** Settings home: a program card and grouped rows that each open a sub-page; the theme switch works in place. */
const SettingsView: Component = () => {
  const settings = useSettings();
  const [query, setQuery] = createSignal('');
  const hit = (label: string) => label.toLocaleLowerCase().includes(query().trim().toLocaleLowerCase());

  const groups = (s: Settings): Item[][] => [
    [
      { label: t('settings.mealsTitle'), row: () => <LinkRow href="/app/settings/meals" label={t('settings.mealsTitle')} value={t('settings.mealsActive', { n: s.meals.length })} Icon={Utensils} /> },
      {
        label: t('settings.fastingTitle'),
        row: () => (
          <LinkRow
            href="/app/settings/fasting"
            label={t('settings.fastingTitle')}
            value={s.fasting.method === 'off' ? t('settings.fastingMethods.off') : `${s.fasting.method} · ${formatTime(`${today()}T${s.fasting.opensAt}`)}`}
            Icon={Timer}
          />
        ),
      },
      { label: t('settings.backupTitle'), row: () => <LinkRow href="/app/settings/backup" label={t('settings.backupTitle')} Icon={Archive} /> },
      { label: t('settings.language'), row: () => <LinkRow href="/app/settings/language" label={t('settings.language')} value={LANGUAGE_NAMES[locale]} Icon={Languages} /> },
    ],
    [
      {
        label: t('common.darkMode'),
        row: () => (
          <div class="flex min-h-14 items-center gap-3 pr-1 pl-4">
            <Moon size={20} class="shrink-0 text-muted" aria-hidden="true" />
            <span class="min-w-0 flex-1 font-medium">{t('common.darkMode')}</span>
            <Switch checked={theme() === 'dark'} onChange={(on) => setTheme(on ? 'dark' : 'light')} label={t('common.darkMode')} />
          </div>
        ),
      },
    ],
  ];

  return (
    <div class="mx-auto max-w-xl">
      <PageHeader title={t('settings.title')} eyebrow={t('settings.lead')} />

      <label class="mb-4 flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 ring-1 ring-border focus-within:outline-2 focus-within:outline-focus">
        <Search size={18} class="shrink-0 text-muted" aria-hidden="true" />
        <span class="sr-only">{t('settings.search')}</span>
        <input
          type="search"
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
          placeholder={t('settings.search')}
          class="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted"
        />
      </label>

      <Show when={settings.data} keyed>
        {(s) => {
          const visible = () => groups(s).map((g) => g.filter((item) => hit(item.label))).filter((g) => g.length);
          const showProgram = () => [t('common.programName'), t('settings.targetsTitle'), t('settings.phasesTitle')].some(hit);
          return (
            <div class="grid gap-4">
              {/* The program stands in for a profile card: what the plan is, and where it is now. */}
              <Show when={showProgram()}>
                <div class={groupClass}>
                  <A href="/app/settings/targets" class="flex min-h-18 items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted">
                    <span class="grid size-12 shrink-0 place-items-center rounded-full bg-ink ring-2 ring-border">
                      <img src="/brand/logo-mark.svg" alt="" class="size-7" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block font-semibold">{t('common.programName')}</span>
                      <span class="tabular block text-sm text-muted">
                        {num(s.startKg, 1)} → {num(goalKg(s), 1)} kg · {t('common.startsOn', { date: formatDate(s.startDate) })}
                      </span>
                    </span>
                    <Chevron />
                  </A>
                  <A
                    href="/app/settings/phases"
                    class="flex min-h-14 items-center gap-3 bg-linear-to-r from-chart-actual/12 to-transparent px-4 transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted"
                  >
                    <Flag size={20} class="shrink-0 text-chart-actual" aria-hidden="true" />
                    <span class="min-w-0 flex-1">
                      <span class="block font-medium">{t('settings.phasesTitle')}</span>
                      <span class="tabular block text-sm text-muted">{phaseSummary(s)}</span>
                    </span>
                    <Chevron />
                  </A>
                </div>
              </Show>

              <For each={visible()}>
                {(group) => (
                  <div class={groupClass}>
                    <For each={group}>{(item) => item.row()}</For>
                  </div>
                )}
              </For>

              <Show when={!showProgram() && !visible().length}>
                <p class="px-1 text-sm text-muted">{t('settings.noResults', { q: query().trim() })}</p>
              </Show>
            </div>
          );
        }}
      </Show>
    </div>
  );
};

export default SettingsView;
