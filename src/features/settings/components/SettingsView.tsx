import { For, Show, type Component } from 'solid-js';
import { Archive, Flag, Palette, Target, Utensils } from 'lucide-solid';

import Card from '@/components/atoms/Card';
import LanguageSwitch from '@/components/molecules/LanguageSwitch';
import PageHeader from '@/components/molecules/PageHeader';
import Section from '@/components/molecules/Section';
import ThemeToggle from '@/components/molecules/ThemeToggle';
import { t } from '@/i18n';
import { useSettings } from '@/services/queries';
import BackupPanel from './BackupPanel';
import MealsForm from './MealsForm';
import PhasesForm from './PhasesForm';
import TargetsForm from './TargetsForm';

const SECTIONS = [
  { id: 'targets', label: () => t('settings.targetsTitle'), Icon: Target },
  { id: 'meals', label: () => t('settings.mealsTitle'), Icon: Utensils },
  { id: 'phases', label: () => t('settings.phasesTitle'), Icon: Flag },
  { id: 'backup', label: () => t('settings.backupTitle'), Icon: Archive },
  { id: 'appearance', label: () => t('settings.appearanceTitle'), Icon: Palette },
];

// The router intercepts hash clicks without reaching the target, so scroll directly.
const jump = (id: string) => (e: MouseEvent) => {
  e.preventDefault();
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
};

const SettingsView: Component = () => {
  const settings = useSettings();
  return (
    <>
      <PageHeader title={t('settings.title')} eyebrow={t('settings.lead')} />
      <div class="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Desktop section list, like the reference's settings sub-sidebar. */}
        <nav aria-label={t('settings.sections')} class="sticky top-4 hidden rounded-2xl bg-surface p-2 ring-1 ring-border lg:block">
          <ul class="flex flex-col gap-0.5">
            <For each={SECTIONS}>
              {(sec) => (
                <li>
                  <a
                    href={`#${sec.id}`}
                    onClick={jump(sec.id)}
                    class="flex h-9 items-center gap-2.5 rounded-md px-2 text-sm font-medium text-muted transition hover:bg-surface-muted hover:text-foreground"
                  >
                    <sec.Icon size={16} stroke-width={1.9} aria-hidden="true" />
                    {sec.label()}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </nav>
        <div class="grid gap-6 lg:max-w-3xl">
          <Show when={settings.data} keyed>
            {(s) => (
              <>
                <Section id="targets" title={t('settings.targetsTitle')}>
                  <Card>
                    <TargetsForm settings={s} />
                  </Card>
                </Section>
                <Section id="meals" title={t('settings.mealsTitle')} lead={t('settings.mealsLead')}>
                  <MealsForm settings={s} />
                </Section>
                <Section id="phases" title={t('settings.phasesTitle')} lead={t('settings.phasesLead')}>
                  <Card>
                    <PhasesForm settings={s} />
                  </Card>
                </Section>
              </>
            )}
          </Show>
          <Section id="backup" title={t('settings.backupTitle')}>
            <Card>
              <BackupPanel />
            </Card>
          </Section>
          <Section id="appearance" title={t('settings.appearanceTitle')}>
            <ul class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
              <li class="flex min-h-14 items-center justify-between gap-3 py-1.5 pr-2 pl-4">
                <span class="font-medium">{t('common.darkMode')}</span>
                <ThemeToggle />
              </li>
              <li class="flex min-h-14 items-center justify-between gap-3 py-1.5 pr-2 pl-4">
                <span class="font-medium">{t('settings.language')}</span>
                <LanguageSwitch />
              </li>
            </ul>
          </Section>
        </div>
      </div>
    </>
  );
};

export default SettingsView;
