import { For, Show, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { ChevronRight, Circle, CircleCheck, Play } from 'lucide-solid';

import ExerciseList from '@/components/molecules/ExerciseList';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { dayPlan, dayStatus, weekPlan, type PlanProgress } from '@/lib/calc';
import { formatDate, num } from '@/lib/format';
import { useDeleteEntry, useSaveEntry } from '@/services/queries';
import type { Settings, WorkoutEntry, WorkoutKind } from '@/services/schema';

type Props = { settings: Settings; date: string; workouts: WorkoutEntry[] };

const GPS_KINDS: WorkoutKind[] = ['walk', 'run'];

/** Sessions scheduled on a date, each only marked done or not, plus the week's progress. */
const WorkoutChecklist: Component<Props> = (props) => {
  const save = useSaveEntry('workouts');
  const remove = useDeleteEntry('workouts');
  const status = () => dayStatus(props.settings, props.date);
  const plan = () => dayPlan(props.settings, props.date, props.workouts);
  const week = () => weekPlan(props.settings, props.date, props.workouts);
  const phaseIndex = () => {
    const d = status();
    return d.status === 'active' ? d.phaseIndex : 0;
  };
  const busy = () => save.isPending || remove.isPending;

  const entries = (item: PlanProgress) => props.workouts.filter((w) => w.date === props.date && w.kind === item.kind);
  const recorded = (item: PlanProgress) => entries(item).find((w) => w.track);

  // Unticking removes manual ticks only: a GPS recording is deleted from its own page.
  const toggle = (item: PlanProgress) => {
    const done = entries(item).filter((w) => !w.track);
    const run = done.length
      ? Promise.all(done.map((w) => remove.mutateAsync(w.id)))
      : save.mutateAsync({ date: props.date, kind: item.kind, minutes: item.minutes });
    run.then(
      () => showToast(t('common.saved')),
      () => showToast(t('common.saveFailed'), 'error'),
    );
  };

  return (
    <section class="min-w-0">
      <div class="mb-2 flex items-baseline justify-between gap-3 px-1">
        <h2 class="font-display text-xl leading-none">{t('common.movementTitle')}</h2>
      </div>

      <Show
        when={plan().length}
        fallback={
          <p class="rounded-2xl bg-surface p-4 text-sm text-muted ring-1 ring-border">
            {status().status === 'before'
              ? t('common.planStarts', { date: formatDate(props.settings.startDate) })
              : status().status === 'active'
                ? t('common.restDay')
                : t('common.noPlan')}
          </p>
        }
      >
        <ul class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
          <For each={plan()}>
            {(item) => (
              <li>
                <Show
                  when={recorded(item)}
                  fallback={
                    <div class="flex items-center">
                      <button
                        type="button"
                        aria-pressed={item.doneOnDate}
                        disabled={busy()}
                        onClick={() => toggle(item)}
                        class="flex min-h-14 min-w-0 flex-1 gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted disabled:cursor-wait items-center"
                      >
                        <Show when={item.doneOnDate} fallback={<Circle size={24} class="shrink-0 text-control" aria-hidden="true" />}>
                          <CircleCheck size={24} class="shrink-0 text-chart-actual" aria-hidden="true" />
                        </Show>
                        <span class="min-w-0 flex-1">
                          <span class="block font-semibold">{tk(`common.kinds.${item.kind}`)}</span>
                          <span class="block text-xs text-muted">{item.minutes} {t('common.min')}</span>
                        </span>
                        <Show when={item.doneOnDate}>
                          <span class="shrink-0 text-xs font-semibold text-chart-actual">{t('common.done')}</span>
                        </Show>
                      </button>
                      <Show when={GPS_KINDS.includes(item.kind) && !item.doneOnDate}>
                        <A
                          href={`/app/workout/record?kind=${item.kind}`}
                          aria-label={t('common.recordKind', { kind: tk(`common.kinds.${item.kind}`) })}
                          title={t('common.recordKind', { kind: tk(`common.kinds.${item.kind}`) })}
                          class="mr-2 grid size-11 shrink-0 place-items-center rounded-full text-primary transition-transform duration-150 ease-out hover:bg-surface-muted active:scale-95"
                        >
                          <Play size={20} aria-hidden="true" />
                        </A>
                      </Show>
                    </div>
                  }
                >
                  {(w) => (
                    <A
                      href={`/app/workout/activity/${w().id}`}
                      aria-label={`${tk(`common.kinds.${item.kind}`)}: ${t('common.viewActivity')}`}
                      class="flex min-h-14 w-full items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted"
                    >
                      <CircleCheck size={24} class="shrink-0 text-chart-actual" aria-hidden="true" />
                      <span class="min-w-0 flex-1">
                        <span class="block font-semibold">{tk(`common.kinds.${item.kind}`)}</span>
                        <span class="tabular block text-xs text-muted">
                          {num(w().track!.distanceM / 1000, 2)} km · {w().minutes} {t('common.min')}
                        </span>
                      </span>
                      <span class="shrink-0 text-xs font-semibold text-chart-actual">{t('common.done')}</span>
                      <ChevronRight size={18} class="shrink-0 text-muted" aria-hidden="true" />
                    </A>
                  )}
                </Show>
                {item.kind === 'strength' && <ExerciseList phaseIndex={phaseIndex()} class="px-4 pb-3" />}
              </li>
            )}
          </For>
        </ul>
      </Show>
      <Show when={week().length}>
        <p class="tabular mt-2 px-1 text-xs text-muted">
          {t('common.planWeek')}: {week().map((p) => `${tk(`common.kinds.${p.kind}`)} ${p.doneThisWeek}/${p.perWeek}`).join(' · ')}
        </p>
      </Show>
    </section>
  );
};

export default WorkoutChecklist;
