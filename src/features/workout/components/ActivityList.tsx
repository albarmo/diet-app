import { For, Show, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { ChevronRight, Play } from 'lucide-solid';

import { buttonClass } from '@/components/atoms/Button';
import { t, tk } from '@/i18n';
import { formatDate, num } from '@/lib/format';
import { clock, pace } from '@/lib/geo';
import type { WorkoutEntry } from '@/services/schema';
import RouteThumb from './RouteThumb';

const RECENT = 20;

/** GPS-recorded walks and runs, newest first, with a button to record a new one. */
const ActivityList: Component<{ workouts: WorkoutEntry[] }> = (props) => {
  const recorded = () =>
    props.workouts
      .filter((w) => w.track)
      .sort((a, b) => b.track!.startedAt.localeCompare(a.track!.startedAt))
      .slice(0, RECENT);

  return (
    <section class="min-w-0">
      <div class="mb-2 flex items-center justify-between gap-3 px-1">
        <h2 class="font-display text-xl leading-none">{t('workout.activities')}</h2>
        <A href="/app/workout/record" class={buttonClass('primary', 'min-h-10 px-4 text-sm')}>
          <Play size={16} aria-hidden="true" />
          {t('workout.record')}
        </A>
      </div>
      <Show when={recorded().length} fallback={<p class="rounded-2xl bg-surface p-4 text-sm text-muted ring-1 ring-border">{t('workout.noActivities')}</p>}>
        <ul class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
          <For each={recorded()}>
            {(w) => (
              <li>
                <A
                  href={`/app/workout/activity/${w.id}`}
                  class="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted"
                >
                  <RouteThumb route={w.track!.route} class="size-12 shrink-0 rounded-lg bg-surface-muted text-primary" />
                  <span class="min-w-0 flex-1">
                    <span class="block font-semibold">
                      {tk(`common.kinds.${w.kind}`)} · {formatDate(w.date, { weekday: 'short', day: 'numeric', month: 'short' })}
                    </span>
                    <span class="tabular block text-xs text-muted">
                      {num(w.track!.distanceM / 1000, 2)} {t('workout.km')} · {clock(w.track!.movingS)} · {pace(w.track!.movingS, w.track!.distanceM)}
                      {t('workout.perKm')}
                    </span>
                  </span>
                  <ChevronRight size={18} class="shrink-0 text-muted" aria-hidden="true" />
                </A>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </section>
  );
};

export default ActivityList;
