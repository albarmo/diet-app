import { For, Show, type Component } from 'solid-js';
import { Circle, CircleCheck } from 'lucide-solid';

import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { dayStatus, mealTargets, nutritionTargets } from '@/lib/calc';
import { mealTimes } from '@/lib/fasting';
import { formatDate, formatTime, num } from '@/lib/format';
import { menuFor } from '@/lib/menus';
import { useDeleteEntry, useSaveEntry } from '@/services/queries';
import type { FoodEntry, MealSlot, Settings } from '@/services/schema';

type Props = { settings: Settings; date: string; foods: FoodEntry[] };

/** What to eat on a date: per-meal target and example menu. Each meal is only marked eaten or not. */
const MealChecklist: Component<Props> = (props) => {
  const save = useSaveEntry('foods');
  const remove = useDeleteEntry('foods');
  const slots = () => mealTargets(props.settings, props.date);
  const day = () => nutritionTargets(props.settings, props.date);
  const busy = () => save.isPending || remove.isPending;
  // Suggested clock times inside the eating window, one per meal slot; none when the window is off.
  const times = () => {
    const f = props.settings.fasting;
    const n = slots()?.length ?? 0;
    return f.method === 'off' || !n ? [] : mealTimes({ ...f, method: f.method }, n).map((hhmm) => formatTime(`${props.date}T${hhmm}`));
  };

  const toggle = (slot: MealSlot, done: FoodEntry[]) => {
    const run = done.length
      ? Promise.all(done.map((f) => remove.mutateAsync(f.id)))
      : save.mutateAsync({ date: props.date, slot, name: menuFor(slot, props.settings.startDate, props.date) });
    run.then(
      () => showToast(t('common.saved')),
      () => showToast(t('common.saveFailed'), 'error'),
    );
  };

  return (
    <section class="min-w-0">
      <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 px-1">
        <h2 class="font-display text-xl leading-none">{t('common.mealsTitle')}</h2>
        <Show when={day()}>
          {(d) => <p class="tabular text-xs font-semibold text-muted">{num(d().kcal)} {t('common.kcal')} · {num(d().proteinG)} {t('common.g')} protein</p>}
        </Show>
      </div>

      <Show
        when={slots()}
        fallback={
          <p class="rounded-2xl bg-surface p-4 text-sm text-muted ring-1 ring-border">
            {dayStatus(props.settings, props.date).status === 'before'
              ? t('common.planStarts', { date: formatDate(props.settings.startDate) })
              : t('common.noTarget')}
          </p>
        }
      >
        {(list) => (
          <>
            <ul class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
              <For each={list()}>
                {(m, i) => {
                  const done = () => props.foods.filter((f) => f.slot === m.slot);
                  return (
                    <li>
                      <button
                        type="button"
                        aria-pressed={done().length > 0}
                        disabled={busy()}
                        onClick={() => toggle(m.slot, done())}
                        class="flex min-h-14 w-full gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted disabled:cursor-wait items-start"
                      >
                        <Show when={done().length} fallback={<Circle size={24} class="shrink-0 text-control" aria-hidden="true" />}>
                          <CircleCheck size={24} class="shrink-0 text-chart-actual" aria-hidden="true" />
                        </Show>
                        <span class="min-w-0 flex-1">
                          <span class="flex flex-wrap items-baseline gap-x-2">
                            <Show when={times()[i()]}>
                              <span class="tabular text-xs font-semibold text-chart-actual">{times()[i()]}</span>
                            </Show>
                            <span class="font-semibold">{tk(`common.slots.${m.slot}`)}</span>
                            <span class="tabular text-xs text-muted">{t('common.mealTarget', { kcal: num(m.kcal), protein: m.proteinG })}</span>
                          </span>
                          <span class="mt-0.5 block text-sm text-muted">{menuFor(m.slot, props.settings.startDate, props.date)}</span>
                        </span>
                        <Show when={done().length}>
                          <span class="shrink-0 pt-0.5 text-xs font-semibold text-chart-actual">{t('common.done')}</span>
                        </Show>
                      </button>
                    </li>
                  );
                }}
              </For>
            </ul>
            <p class="mt-2 px-1 text-xs text-muted">{t('common.mealsNote')}</p>
          </>
        )}
      </Show>
    </section>
  );
};

export default MealChecklist;
