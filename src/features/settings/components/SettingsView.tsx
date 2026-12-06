import { For, Show, type Component, type JSX } from 'solid-js';
import { Archive, Flag, Palette, Target, Utensils } from 'lucide-solid';

import Card from '@/components/atoms/Card';
import LanguageSwitch from '@/components/molecules/LanguageSwitch';
import PageHeader from '@/components/molecules/PageHeader';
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

const Section: Component<{ id: string; title: string; lead?: string; children: JSX.Element }> = (props) => (
  <Card id={props.id} class="scroll-mt-4">
    <h2 class="font-display text-2xl leading-none">{props.title}</h2>
    <Show when={props.lead}>
      <p class="mt-1 text-sm text-muted">{props.lead}</p>
    </Show>
    <div class="mt-4">{props.children}</div>
  </Card>
);

const SettingsView: Component = () => {
  const settings = useSettings();
  return (
    <>
      <PageHeader title={t('settings.title')}>
        <p class="mt-1 text-muted">{t('settings.lead')}</p>
      </PageHeader>
      <div class="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Desktop section list, like the reference's settings sub-sidebar. */}
        <nav aria-label={t('settings.sections')} class="sticky top-4 hidden rounded-xl border border-border bg-surface p-2 lg:block">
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
        <div class="grid gap-4 lg:max-w-3xl">
          <Show when={settings.data} keyed>
            {(s) => (
              <>
                <Section id="targets" title={t('settings.targetsTitle')}>
                  <TargetsForm settings={s} />
                </Section>
                <Section id="meals" title={t('settings.mealsTitle')} lead={t('settings.mealsLead')}>
                  <MealsForm settings={s} />
                </Section>
                <Section id="phases" title={t('settings.phasesTitle')} lead={t('settings.phasesLead')}>
                  <PhasesForm settings={s} />
                </Section>
              </>
            )}
          </Show>
          <Section id="backup" title={t('settings.backupTitle')}>
            <BackupPanel />
          </Section>
          <Section id="appearance" title={t('settings.appearanceTitle')}>
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span class="text-sm font-medium">{t('common.darkMode')}</span>
              <ThemeToggle />
              <span class="text-sm font-medium sm:ml-4">{t('settings.language')}</span>
              <LanguageSwitch />
            </div>
          </Section>
        </div>
      </div>
    </>
  );
};

export default SettingsView;
