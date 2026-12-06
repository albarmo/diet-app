import { createMemo, createSignal, For, onMount, Show, type Component } from 'solid-js';
import { useSearchParams } from '@solidjs/router';
import { Plus } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import Card from '@/components/atoms/Card';
import DateSelector from '@/components/molecules/DateSelector';
import EmptyState from '@/components/molecules/EmptyState';
import EntryRow from '@/components/molecules/EntryRow';
import MetricCard from '@/components/molecules/MetricCard';
import PageHeader from '@/components/molecules/PageHeader';
import BottomSheet from '@/components/organisms/BottomSheet';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { onDate, weekPlan, type PlanProgress } from '@/lib/calc';
import { num } from '@/lib/format';
import { useDeleteEntry, useEntries, useSaveEntry, useSettings } from '@/services/queries';
import type { WorkoutEntry } from '@/services/schema';
import { activeDate, setActiveDate } from '@/store/activeDate';
import WeeklyPlan from './WeeklyPlan';
import WorkoutForm from './WorkoutForm';

const WorkoutView: Component = () => {
  const settings = useSettings();
  const workouts = useEntries('workouts');
  const save = useSaveEntry('workouts');
  const remove = useDeleteEntry('workouts');
  const [sheet, setSheet] = createSignal<{ entry?: WorkoutEntry } | null>(null);
  const [params, setParams] = useSearchParams();

  onMount(() => {
    if (!params.add) return;
    setSheet({});
    setParams({ add: undefined }, { replace: true });
  });

  const day = createMemo(() => onDate(workouts.data ?? [], activeDate()));
  const minutes = () => day().reduce((n, w) => n + w.minutes, 0);
  // Steps are typed in (no sensor in V1); no entry with steps means "not logged", not 0.
  const steps = () => {
    const logged = day().filter((w) => w.steps !== undefined);
    return logged.length ? logged.reduce((n, w) => n + w.steps!, 0) : null;
  };
  const plan = createMemo(() => (settings.data ? weekPlan(settings.data, activeDate(), workouts.data ?? []) : []));

  const quickLog = (item: PlanProgress) =>
    save.mutateAsync({ date: activeDate(), kind: item.kind, minutes: item.minutes }).then(
      () => showToast(t('common.saved')),
      () => showToast(t('common.saveFailed'), 'error'),
    );

  return (
    <>
      <PageHeader title={t('workout.title')} action={<DateSelector value={activeDate()} onChange={setActiveDate} />} />
      <div class="grid gap-4 lg:grid-cols-2">
        <div class="grid grid-cols-2 gap-3">
          <MetricCard label={t('workout.minutes')} value={num(minutes())} unit={t('common.min')} />
          <MetricCard
            label={t('workout.steps')}
            value={steps() === null ? '—' : num(steps()!)}
            sub={steps() === null ? t('workout.stepsNone') : t('workout.fromEntries')}
          />
        </div>
        <Card class="lg:row-span-2">
          <h2 class="mb-3 font-display text-2xl leading-none">{t('workout.planTitle')}</h2>
          <WeeklyPlan plan={plan()} onQuickLog={quickLog} busy={save.isPending} />
        </Card>
        <Card>
          <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 class="font-display text-2xl leading-none">{t('workout.listTitle')}</h2>
            <Button variant="secondary" onClick={() => setSheet({})}>
              <Plus size={18} aria-hidden="true" />
              {t('workout.add')}
            </Button>
          </div>
          <Show when={day().length} fallback={<EmptyState text={t('workout.empty')} art="/brand/empty-workout.svg" />}>
            <ul class="divide-y divide-border">
              <For each={day()}>
                {(w) => (
                  <EntryRow
                    title={tk(`common.kinds.${w.kind}`)}
                    meta={[w.steps !== undefined ? `${num(w.steps)} ${t('common.steps')}` : null, w.note].filter(Boolean).join(' · ') || undefined}
                    value={`${w.minutes} ${t('common.min')}`}
                    onEdit={() => setSheet({ entry: w })}
                    onDelete={() => remove.mutateAsync(w.id).then(() => showToast(t('common.deleted')), () => showToast(t('common.saveFailed'), 'error'))}
                  />
                )}
              </For>
            </ul>
          </Show>
        </Card>
      </div>

      <BottomSheet open={!!sheet()} title={sheet()?.entry ? t('workout.editTitle') : t('workout.formTitle')} onClose={() => setSheet(null)}>
        <Show when={sheet()} keyed>
          {(s) => <WorkoutForm entry={s.entry} date={activeDate()} onDone={() => setSheet(null)} />}
        </Show>
      </BottomSheet>
    </>
  );
};

export default WorkoutView;
