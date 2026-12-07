import { For, Show, type Component } from 'solid-js';

import Photo from '@/components/atoms/Photo';
import Ring from '@/components/atoms/Ring';
import { t } from '@/i18n';
import { dayStatus, lastWeek, mealTargets, nutritionTargets } from '@/lib/calc';
import { today } from '@/lib/dates';
import { num } from '@/lib/format';
import { foodPhoto } from '@/lib/media';
import { menusFor } from '@/lib/menus';
import type { FoodEntry, Settings } from '@/services/schema';
import FoodSearch from './FoodSearch';

/** Food page hero: today's meals as a ring, the calories and protein of what was eaten (one segment per meal), and food search. */
const FoodHeader: Component<{ settings: Settings; foods: FoodEntry[] }> = (props) => {
  const meals = () =>
    (mealTargets(props.settings, today()) ?? []).map((m) => {
      const name = props.foods.find((f) => f.slot === m.slot)?.name;
      // A meal logged under an older menu list counts as its target.
      const eaten = name === undefined ? null : (menusFor(m.slot, m.kcal).find((x) => x.name === name) ?? m);
      return { done: !!eaten, kcal: eaten?.kcal ?? 0, proteinG: eaten?.proteinG ?? 0 };
    });
  const count = () => ({ done: meals().filter((m) => m.done).length, total: meals().length });
  const sum = (key: 'kcal' | 'proteinG') => meals().reduce((n, m) => n + m[key], 0);
  const bars = () => {
    const day = nutritionTargets(props.settings, today());
    return day
      ? [
          { label: t('food.calories'), value: `${num(sum('kcal'))}/${num(day.kcal)}` },
          { label: t('food.protein'), value: `${num(sum('proteinG'))}/${num(day.proteinG)} ${t('common.g')}` },
        ]
      : [];
  };

  return (
    // Edge to edge on phones, where it fades into the dark page; a card on wide screens (same as the workout hero).
    // Dark in both themes, so the shared ring and segments get their dark-theme colours here.
    <header class="relative isolate -mx-4 -mt-6 overflow-hidden rounded-b-3xl bg-[#0a0a0b] px-4 pt-44 pb-5 text-white sm:-mx-5 sm:px-5 md:-mx-6 md:px-6 lg:mx-0 lg:mt-0 lg:rounded-3xl lg:px-6 lg:pb-6 [--color-chart-actual:var(--color-lime)] [--color-danger:#f87171] [--color-foreground:#fff]">
      {/* Fixed height: search results make the hero taller, and the photo must not zoom with it. The fade runs a little past it, so its edge never shows. */}
      <Photo src={foodPhoto} class="absolute inset-x-0 top-0 -z-10 h-80" />
      <div class="absolute inset-x-0 top-0 -z-10 h-81 bg-linear-to-t from-[#0a0a0b] from-5% via-[#0a0a0b]/75 via-40% to-transparent to-75%" />
      <div class="flex items-center justify-between gap-4">
        <div class="min-w-0">
          <Show when={count().total}>
            <p class="text-sm font-semibold text-white/70">{t('common.weekOf', { n: dayStatus(props.settings, today()).week ?? 1, total: lastWeek(props.settings) })}</p>
          </Show>
          <h1 class="font-display text-6xl leading-none">{t('food.title')}</h1>
          <Show when={count().total}>
            <p class="tabular mt-1 text-white/70">{t('food.eatenOf', count())}</p>
          </Show>
        </div>
        <Show when={count().total}>
          <Ring value={count().done / count().total} class="size-24">
            <span class="tabular font-display text-2xl" aria-hidden="true">
              {count().done}/{count().total}
            </span>
          </Ring>
        </Show>
      </div>

      <Show when={bars().length}>
        <ul class="mt-5 grid grid-cols-2 gap-x-3">
          <For each={bars()}>
            {(bar) => (
              <li class="min-w-0">
                <p class="flex justify-between gap-2 text-sm font-semibold">
                  <span class="truncate">{bar.label}</span>
                  <span class="tabular text-white/70">{bar.value}</span>
                </p>
                <div class="mt-2 flex gap-1" aria-hidden="true">
                  <For each={meals()}>{(m) => <span class={`h-1.5 flex-1 rounded-full ${m.done ? 'bg-chart-actual' : 'bg-foreground/15'}`} />}</For>
                </div>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <div class="mt-6">
        <FoodSearch />
      </div>
    </header>
  );
};

export default FoodHeader;
