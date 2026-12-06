import { For, Show, type Component } from 'solid-js';
import { Circle, CircleCheck } from 'lucide-solid';

import { t, tk } from '@/i18n';
import type { PlanProgress } from '@/lib/calc';

// Planned activities with this week's count. Unchecked items carry no penalty; tapping logs one session.
const WeeklyPlan: Component<{ plan: PlanProgress[]; onQuickLog: (item: PlanProgress) => void; busy?: boolean }> = (props) => (
  <Show when={props.plan.length} fallback={<p class="text-sm text-muted">{t('workout.planEmpty')}</p>}>
    <ul class="flex flex-col gap-2">
      <For each={props.plan}>
        {(item) => {
          const kind = () => tk(`common.kinds.${item.kind}`);
          return (
            <li>
              <button
                type="button"
                disabled={props.busy}
                onClick={() => props.onQuickLog(item)}
                aria-label={t('workout.quickLog', { kind: kind(), min: item.minutes })}
                class="flex min-h-14 w-full items-center gap-3 rounded-md border border-border px-3 text-left transition hover:bg-surface-muted disabled:opacity-60"
              >
                {item.doneOnDate ? (
                  <CircleCheck size={24} class="shrink-0 text-chart-actual" aria-hidden="true" />
                ) : (
                  <Circle size={24} class="shrink-0 text-control" aria-hidden="true" />
                )}
                <span class="min-w-0 flex-1">
                  <span class="block font-semibold">{kind()}</span>
                  <span class="block text-xs text-muted">{item.minutes} {t('common.min')}</span>
                </span>
                <span class="tabular text-sm font-semibold">{t('workout.planCount', { done: item.doneThisWeek, total: item.perWeek })}</span>
              </button>
            </li>
          );
        }}
      </For>
    </ul>
  </Show>
);

export default WeeklyPlan;
