import { For, Show, type Component } from 'solid-js';
import { Circle, CircleCheck } from 'lucide-solid';

import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { dayStatus, mealTargets, nutritionTargets } from '@/lib/calc';
import { mealTimes } from '@/lib/fasting';
import { formatDate, formatTime, num } from '@/lib/format';
import { menuFor, menusFor } from '@/lib/menus';
import { useDeleteEntry, useEntries, useSaveEntry } from '@/services/queries';
import type { FoodEntry, MealSlot, Settings } from '@/services/schema';

type Props = { settings: Settings; date: string; foods: FoodEntry[] };

/** Ticks a meal off under a menu name, or removes the entries it already has. */
export const useMealToggle = () => {
  const save = useSaveEntry('foods');
  const remove = useDeleteEntry('foods');
  return {
    busy: () => save.isPending || remove.isPending,
    toggle: (date: string, slot: MealSlot, done: FoodEntry[], name: string) => {
      const run = done.length ? Promise.all(done.map((f) => remove.mutateAsync(f.id))) : save.mutateAsync({ date, slot, name });
      run.then(
        () => showToast(t('common.saved')),
        () => showToast(t('common.saveFailed'), 'error'),
      );
    },
  };
};

/** What to eat on a date: per-meal target and menu (picked on the Food page). Each meal is only marked eaten or not. */
const MealChecklist: Component<Props> = (props) => {
  const picks = useEntries('picks');
  const meal = useMealToggle();
  const slots = () => mealTargets(props.settings, props.date);
  const day = () => nutritionTargets(props.settings, props.date);
  // Suggested clock times inside the eating window, one per meal slot; none when the window is off.
  const times = () => {
    const f = props.settings.fasting;
    const n = slots()?.length ?? 0;
    return f.method === 'off' || !n ? [] : mealTimes({ ...f, method: f.method }, n).map((hhmm) => formatTime(`${props.date}T${hhmm}`));
  };

  const menu = (slot: MealSlot) => menuFor(slot, props.settings.startDate, props.date, picks.data ?? []);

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
                  const name = () => done()[0]?.name ?? menu(m.slot);
                  // Meals logged under an older menu list have a name only.
                  const portions = () => menusFor(m.slot, m.kcal).find((x) => x.name === name())?.portions.join(', ');
                  return (
                    <li>
                      <button
                        type="button"
                        aria-pressed={done().length > 0}
                        disabled={meal.busy()}
                        onClick={() => meal.toggle(props.date, m.slot, done(), menu(m.slot))}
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
                          <span class="mt-0.5 block text-sm">{name()}</span>
                          <span class="tabular mt-0.5 block text-sm text-muted">{portions()}</span>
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
