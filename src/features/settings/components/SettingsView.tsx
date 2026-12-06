import { Show, type Component, type JSX } from 'solid-js';

import Card from '@/components/atoms/Card';
import LanguageSwitch from '@/components/molecules/LanguageSwitch';
import PageHeader from '@/components/molecules/PageHeader';
import ThemeToggle from '@/components/molecules/ThemeToggle';
import { t } from '@/i18n';
import { useSettings } from '@/services/queries';
import BackupPanel from './BackupPanel';
import PhasesForm from './PhasesForm';
import TargetsForm from './TargetsForm';

const Section: Component<{ title: string; lead?: string; children: JSX.Element }> = (props) => (
  <Card>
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
      <div class="grid gap-4 lg:grid-cols-2">
        <Show when={settings.data} keyed>
          {(s) => (
            <>
              <Section title={t('settings.targetsTitle')}>
                <TargetsForm settings={s} />
              </Section>
              <Section title={t('settings.phasesTitle')} lead={t('settings.phasesLead')}>
                <PhasesForm settings={s} />
              </Section>
            </>
          )}
        </Show>
        <Section title={t('settings.backupTitle')}>
          <BackupPanel />
        </Section>
        <Section title={t('settings.appearanceTitle')}>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span class="text-sm font-medium">{t('common.darkMode')}</span>
            <ThemeToggle />
            <span class="text-sm font-medium sm:ml-4">{t('settings.language')}</span>
            <LanguageSwitch />
          </div>
        </Section>
      </div>
    </>
  );
};

export default SettingsView;
