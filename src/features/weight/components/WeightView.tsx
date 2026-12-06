import { createEffect, createSignal, Show, type Component } from 'solid-js';
import { useSearchParams } from '@solidjs/router';
import { Plus } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import Card from '@/components/atoms/Card';
import EmptyState from '@/components/molecules/EmptyState';
import PageHeader from '@/components/molecules/PageHeader';
import Section from '@/components/molecules/Section';
import BottomSheet from '@/components/organisms/BottomSheet';
import { t } from '@/i18n';
import { dayStatus, lastWeek } from '@/lib/calc';
import { today } from '@/lib/dates';
import { useEntries, useSettings } from '@/services/queries';
import type { WeightEntry } from '@/services/schema';
import { activeDate } from '@/store/activeDate';
import PhaseTimeline from './PhaseTimeline';
import WaistCard from './WaistCard';
import WeightChart from './WeightChart';
import WeightForm from './WeightForm';
import WeightHero from './WeightHero';
import WeightHistory from './WeightHistory';

const WeightView: Component = () => {
  const settings = useSettings();
  const weights = useEntries('weights');
  const [sheet, setSheet] = createSignal<{ entry?: WeightEntry } | null>(null);
  const [params, setParams] = useSearchParams();

  // The tab bar's centre button links here with ?add=1, also while this page is already open.
  createEffect(() => {
    if (!params.add) return;
    setSheet({});
    setParams({ add: undefined }, { replace: true });
  });

  const list = () => weights.data ?? [];
  // Where the plan is today: "Week 3 of 40", before the start, or maintenance.
  const status = () => {
    const s = settings.data;
    if (!s) return undefined;
    const d = dayStatus(s, today());
    return d.status === 'active' ? t('common.weekOf', { n: d.week, total: lastWeek(s) }) : d.status === 'before' ? t('common.beforeStart') : t('common.maintenance');
  };

  return (
    <>
      <PageHeader
        title={t('weight.title')}
        eyebrow={status()}
        action={
          <Button class="rounded-full px-4" onClick={() => setSheet({})}>
            <Plus size={18} aria-hidden="true" />
            {t('weight.add')}
          </Button>
        }
      />

      <Show when={settings.data} keyed>
        {(s) => (
          <>
            <WeightHero settings={s} latest={list().at(-1)} />
            <div class="grid gap-5 lg:grid-cols-3 lg:items-start">
              <Section title={t('weight.chartTitle')} class="lg:col-span-2">
                <Card>
                  <WeightChart settings={s} weights={list()} />
                </Card>
              </Section>
              <div class="grid gap-5">
                <Section title={t('weight.phasesTitle')}>
                  <Card>
                    <PhaseTimeline settings={s} date={activeDate()} />
                  </Card>
                </Section>
                <Section title={t('weight.waistTitle')}>
                  <Card>
                    <WaistCard weights={list()} />
                  </Card>
                </Section>
              </div>
              <Section title={t('weight.historyTitle')} class="lg:col-span-3">
                <Show when={list().length} fallback={<Card><EmptyState text={t('weight.empty')} art="/brand/empty-weight.svg" /></Card>}>
                  <WeightHistory weights={list()} onEdit={(entry) => setSheet({ entry })} />
                </Show>
              </Section>
            </div>
          </>
        )}
      </Show>

      <BottomSheet open={!!sheet()} title={sheet()?.entry ? t('weight.editTitle') : t('weight.formTitle')} onClose={() => setSheet(null)}>
        <Show when={sheet()} keyed>
          {(s) => <WeightForm entry={s.entry} date={activeDate()} onDone={() => setSheet(null)} />}
        </Show>
      </BottomSheet>
    </>
  );
};

export default WeightView;
