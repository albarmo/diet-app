import { For, Show, type Component } from 'solid-js';

import Photo from '@/components/atoms/Photo';
import Ring from '@/components/atoms/Ring';
import { t, tk } from '@/i18n';
import { dayStatus, lastWeek, weekPlan, weekTotals } from '@/lib/calc';
import { today } from '@/lib/dates';
import { heroPhoto } from '@/lib/media';
import type { Settings, WorkoutEntry } from '@/services/schema';

/**
 * Workout page hero: a photo behind this week's progress (a ring, and one segment per planned session of each kind).
 * Edge to edge on phones, where it fades into the dark page; a card on wide screens. Always dark, so it pins the colours it uses.
 */
const WorkoutHeader: Component<{ settings: Settings; workouts: WorkoutEntry[] }> = (props) => {
  const week = () => weekPlan(props.settings, today(), props.workouts);
  const totals = () => weekTotals(week());
  const share = () => (totals().total ? totals().done / totals().total : 0);

  return (
    <header
      class="[--color-background:#0a0a0b] [--color-chart-actual:var(--color-lime)] [--color-foreground:#fff] relative isolate -mx-4 -mt-6 flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-b-3xl bg-background px-4 pb-4 text-foreground sm:-mx-5 sm:px-5 md:-mx-6 md:px-6 lg:mx-0 lg:mt-0 lg:rounded-3xl lg:p-6"
    >
      {/* Stops above the rounded bottom corners: their anti-aliasing would let a faint photo outline through the fade. */}
      <Photo src={heroPhoto('run')} class="absolute inset-x-0 top-0 bottom-8 -z-10 [&>img]:object-top" />
      <div class="absolute inset-0 -z-10 bg-linear-to-t from-background from-10% via-background/75 via-45% to-transparent to-75%" />
      <div class="flex items-center justify-between gap-4">
        <div class="min-w-0">
          <Show when={week().length}>
            <p class="text-sm font-semibold text-foreground/80">{t('common.weekOf', { n: dayStatus(props.settings, today()).week ?? 1, total: lastWeek(props.settings) })}</p>
          </Show>
          <h1 class="font-display text-5xl leading-none min-[360px]:text-6xl">{t('workout.title')}</h1>
          <Show when={week().length}>
            <p class="tabular mt-1 text-foreground/80">{t('common.weekSessions', totals())}</p>
          </Show>
        </div>
        <Show when={week().length}>
          <Ring value={share()} class="size-24">
            <span class="tabular font-display text-2xl">{Math.round(share() * 100)}%</span>
          </Ring>
        </Show>
      </div>

      <Show when={week().length}>
        <ul class="mt-5 grid grid-cols-2 gap-x-3 gap-y-4">
          <For each={week()}>
            {(p) => (
              <li class="min-w-0">
                <p class="flex justify-between gap-2 text-sm font-semibold">
                  <span class="truncate">{tk(`common.kinds.${p.kind}`)}</span>
                  <span class="tabular text-foreground/80">
                    {p.doneThisWeek}/{p.perWeek}
                  </span>
                </p>
                <div class="mt-2 flex gap-1" aria-hidden="true">
                  <For each={Array.from({ length: p.perWeek })}>
                    {(_, i) => <span class={`h-1.5 flex-1 rounded-full ${i() < p.doneThisWeek ? 'bg-chart-actual' : 'bg-foreground/15'}`} />}
                  </For>
                </div>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </header>
  );
};

export default WorkoutHeader;
