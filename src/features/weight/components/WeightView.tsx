import { createEffect, createSignal, Show, type Component } from 'solid-js';
import { useSearchParams } from '@solidjs/router';
import { Plus } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import Card from '@/components/atoms/Card';
import EmptyState from '@/components/molecules/EmptyState';
import PageHeader from '@/components/molecules/PageHeader';
import BottomSheet from '@/components/organisms/BottomSheet';
import { t } from '@/i18n';
import { formatDate, num } from '@/lib/format';
import { useEntries, useSettings } from '@/services/queries';
import type { WeightEntry } from '@/services/schema';
import { activeDate } from '@/store/activeDate';
import PhaseTimeline from './PhaseTimeline';
import WaistCard from './WaistCard';
import WeightChart from './WeightChart';
import WeightForm from './WeightForm';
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
  const latest = () => list().at(-1);

  return (
    <>
      <PageHeader
        title={t('weight.title')}
        action={
          <Button onClick={() => setSheet({})}>
            <Plus size={18} aria-hidden="true" />
            {t('weight.add')}
          </Button>
        }
      >
        <Show when={latest()} keyed>
          {(w) => (
            <>
              <p class="tabular mt-3 font-display text-[64px] leading-none lg:text-[88px]">
                {num(w.kg, 1)}
                <span class="ml-1 font-sans text-xl font-bold normal-case text-muted">kg</span>
              </p>
              <p class="mt-2 text-sm text-muted">{t('weight.last', { date: formatDate(w.date) })}</p>
            </>
          )}
        </Show>
      </PageHeader>

      <Show when={settings.data} keyed>
        {(s) => (
          <div class="grid gap-4 lg:grid-cols-3">
            <Card class="lg:col-span-2">
              <h2 class="mb-3 font-display text-2xl leading-none">{t('weight.chartTitle')}</h2>
              <WeightChart settings={s} weights={list()} />
            </Card>
            <div class="flex flex-col gap-4">
              <Card>
                <h2 class="mb-4 font-display text-2xl leading-none">{t('weight.phasesTitle')}</h2>
                <PhaseTimeline settings={s} date={activeDate()} />
              </Card>
              <Card>
                <h2 class="mb-3 font-display text-2xl leading-none">{t('weight.waistTitle')}</h2>
                <WaistCard weights={list()} />
              </Card>
            </div>
            <Card class="lg:col-span-3">
              <h2 class="mb-2 font-display text-2xl leading-none">{t('weight.historyTitle')}</h2>
              <Show when={list().length} fallback={<EmptyState text={t('weight.empty')} art="/brand/empty-weight.svg" />}>
                <WeightHistory weights={list()} onEdit={(entry) => setSheet({ entry })} />
              </Show>
            </Card>
          </div>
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
