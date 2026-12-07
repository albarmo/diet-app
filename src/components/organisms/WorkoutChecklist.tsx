import { For, Show, type Component } from 'solid-js';

import Ring from '@/components/atoms/Ring';
import SessionCard from '@/components/organisms/SessionCard';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { allWorkouts, dayPlan, dayStatus, lastWeek, weekPlan, weekTotals, type PlanProgress } from '@/lib/calc';
import { formatDate } from '@/lib/format';
import { useDeleteEntry, useSaveEntry } from '@/services/queries';
import type { Settings, WorkoutEntry } from '@/services/schema';

type Props = {
  settings: Settings;
  date: string;
  workouts: WorkoutEntry[];
  /** Show every workout kind, not only the ones scheduled on the date. The workout page's header has the week's progress. */
  all?: boolean;
};

/** Sessions scheduled on a date (or every kind, with `all`) as photo cards, each only done or not, plus the week's progress. */
const WorkoutChecklist: Component<Props> = (props) => {
  const save = useSaveEntry('workouts');
  const remove = useDeleteEntry('workouts');
  const status = () => dayStatus(props.settings, props.date);
  const plan = () => (props.all ? allWorkouts : dayPlan)(props.settings, props.date, props.workouts);
  const week = () => weekPlan(props.settings, props.date, props.workouts);
  const phaseIndex = () => {
    const d = status();
    return d.status === 'active' ? d.phaseIndex : 0;
  };
  const busy = () => save.isPending || remove.isPending;
  const weekDone = () => weekTotals(week()).done;
  const weekTotal = () => weekTotals(week()).total;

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
      <h2 class="mb-2 px-1 font-display text-xl leading-none">{t(props.all ? 'common.allWorkouts' : 'common.movementTitle')}</h2>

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
        {/* `all`: a grid of small cards. Otherwise a snap row that peeks the next card on phones, a grid on wide screens. */}
        <ul
          class={
            props.all
              ? 'grid grid-cols-2 gap-3'
              : '-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0'
          }
        >
          <For each={plan()}>
            {(item) => (
              <li class={props.all ? 'min-w-0' : `shrink-0 snap-start ${plan().length > 1 ? 'w-[85%] max-w-sm lg:w-auto lg:max-w-none' : 'w-full'}`}>
                <SessionCard compact={props.all} item={item} date={props.date} phaseIndex={phaseIndex()} recorded={recorded(item)} busy={busy()} onToggle={() => toggle(item)} />
              </li>
            )}
          </For>
        </ul>
      </Show>

      <Show when={!props.all && week().length}>
        <div class="mt-3 flex items-center gap-4 rounded-2xl bg-surface p-4 ring-1 ring-border">
          <Ring value={weekTotal() ? weekDone() / weekTotal() : 0} class="size-16">
            <span class="tabular text-sm font-bold">{weekTotal() ? Math.round((weekDone() / weekTotal()) * 100) : 0}%</span>
          </Ring>
          <div class="min-w-0">
            <p class="text-sm font-semibold text-muted">{t('common.weekOf', { n: status().week ?? 1, total: lastWeek(props.settings) })}</p>
            <p class="tabular font-display text-2xl leading-tight">{t('common.weekSessions', { done: weekDone(), total: weekTotal() })}</p>
            <p class="tabular mt-0.5 text-xs text-muted">
              <For each={week()}>{(p, i) => `${i() ? ' · ' : ''}${tk(`common.kinds.${p.kind}`)} ${p.doneThisWeek}/${p.perWeek}`}</For>
            </p>
          </div>
        </div>
      </Show>
    </section>
  );
};

export default WorkoutChecklist;
