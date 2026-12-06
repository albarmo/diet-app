import { For, Match, Show, Switch as Case, type Component } from 'solid-js';
import { A, Navigate, useLocation, useParams } from '@solidjs/router';
import { Check, ChevronLeft } from 'lucide-solid';

import Card from '@/components/atoms/Card';
import { locale, t } from '@/i18n';
import { localizedPath, type Locale } from '@/i18n/paths';
import { useSettings } from '@/services/queries';
import BackupPanel from './BackupPanel';
import FastingForm from './FastingForm';
import MealsForm from './MealsForm';
import PhasesForm from './PhasesForm';
import { groupClass, LANGUAGE_NAMES } from './SettingsView';
import TargetsForm from './TargetsForm';

const SECTIONS = {
  targets: { title: () => t('settings.targetsTitle'), lead: () => undefined },
  phases: { title: () => t('settings.phasesTitle'), lead: () => t('settings.phasesLead') },
  meals: { title: () => t('settings.mealsTitle'), lead: () => t('settings.mealsLead') },
  fasting: { title: () => t('settings.fastingTitle'), lead: () => t('settings.fastingLead') },
  backup: { title: () => t('settings.backupTitle'), lead: () => t('settings.backupLead') },
  language: { title: () => t('settings.language'), lead: () => undefined },
} as const;
type SectionId = keyof typeof SECTIONS;

// Plain links with rel="external": the locale is read once at startup, so switching needs a full page load.
const LanguageList: Component = () => {
  const location = useLocation();
  return (
    <ul class={groupClass}>
      <For each={Object.keys(LANGUAGE_NAMES) as Locale[]}>
        {(code) => (
          <li>
            <a
              href={localizedPath(location.pathname, code)}
              rel="external"
              hreflang={code}
              lang={code}
              aria-current={code === locale ? 'true' : undefined}
              class="flex min-h-14 items-center gap-3 px-4 font-medium transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted"
            >
              <span class="flex-1">{LANGUAGE_NAMES[code]}</span>
              <Show when={code === locale}>
                <Check size={20} class="text-chart-actual" aria-hidden="true" />
              </Show>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
};

/** One settings sub-page: back to the list, a centred title, then that section's form. */
const SettingsDetail: Component = () => {
  const params = useParams();
  const settings = useSettings();
  const id = () => params.section as SectionId;

  return (
    <Show when={id() in SECTIONS} fallback={<Navigate href="/app/settings" />}>
      <div class="mx-auto max-w-xl">
        <header class="relative mb-5 flex min-h-11 items-center justify-center">
          <A
            href="/app/settings"
            aria-label={t('settings.back')}
            title={t('settings.back')}
            class="absolute left-0 grid size-11 place-items-center rounded-full transition-transform duration-150 ease-out hover:bg-surface-muted active:scale-95"
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </A>
          <h1 class="px-12 text-center text-lg font-semibold">{SECTIONS[id()].title()}</h1>
        </header>
        <Show when={SECTIONS[id()].lead()}>
          <p class="mb-4 px-1 text-sm text-muted">{SECTIONS[id()].lead()}</p>
        </Show>

        <Case>
          <Match when={id() === 'language'}>
            <LanguageList />
          </Match>
          <Match when={id() === 'backup'}>
            <Card>
              <BackupPanel />
            </Card>
          </Match>
          <Match when={settings.data} keyed>
            {(s) => (
              <Case>
                <Match when={id() === 'targets'}>
                  <TargetsForm settings={s} />
                </Match>
                <Match when={id() === 'phases'}>
                  <PhasesForm settings={s} />
                </Match>
                <Match when={id() === 'meals'}>
                  <MealsForm settings={s} />
                </Match>
                <Match when={id() === 'fasting'}>
                  <FastingForm settings={s} />
                </Match>
              </Case>
            )}
          </Match>
        </Case>
      </div>
    </Show>
  );
};

export default SettingsDetail;
