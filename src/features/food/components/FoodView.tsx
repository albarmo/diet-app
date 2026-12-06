import { createMemo, createSignal, For, onMount, Show, type Component } from 'solid-js';
import { useSearchParams } from '@solidjs/router';

import Card from '@/components/atoms/Card';
import DateSelector from '@/components/molecules/DateSelector';
import PageHeader from '@/components/molecules/PageHeader';
import BottomSheet from '@/components/organisms/BottomSheet';
import { t } from '@/i18n';
import { nutritionTargets, onDate, totals } from '@/lib/calc';
import { useEntries, useSettings } from '@/services/queries';
import { MEAL_SLOTS, type FoodEntry, type MealSlot } from '@/services/schema';
import { activeDate, setActiveDate } from '@/store/activeDate';
import FoodForm from './FoodForm';
import MealGroup from './MealGroup';
import NutritionSummary from './NutritionSummary';

const FoodView: Component = () => {
  const settings = useSettings();
  const foods = useEntries('foods');
  const [sheet, setSheet] = createSignal<{ slot: MealSlot; entry?: FoodEntry } | null>(null);
  const [params, setParams] = useSearchParams();

  onMount(() => {
    if (!params.add) return;
    setSheet({ slot: 'breakfast' });
    setParams({ add: undefined }, { replace: true });
  });

  const day = createMemo(() => onDate(foods.data ?? [], activeDate()));
  const sum = createMemo(() => totals(day()));
  const targets = createMemo(() => (settings.data ? nutritionTargets(settings.data, activeDate()) : null));
  // Up to 8 distinct foods, newest first, for quick add.
  const recent = createMemo(() => {
    const seen = new Set<string>();
    return [...(foods.data ?? [])].reverse().filter((f) => !seen.has(f.name.toLowerCase()) && seen.add(f.name.toLowerCase())).slice(0, 8);
  });

  return (
    <>
      <PageHeader title={t('food.title')} action={<DateSelector value={activeDate()} onChange={setActiveDate} />} />
      <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
        <Card class="lg:sticky lg:top-10">
          <NutritionSummary kcal={sum().kcal} proteinG={sum().proteinG} kcalTarget={targets()?.kcal} proteinTarget={targets()?.proteinG} />
        </Card>
        <div class="flex flex-col gap-3">
          <For each={MEAL_SLOTS}>
            {(slot) => (
              <MealGroup
                slot={slot}
                entries={day().filter((f) => f.slot === slot)}
                onAdd={() => setSheet({ slot })}
                onEdit={(entry) => setSheet({ slot: entry.slot, entry })}
              />
            )}
          </For>
        </div>
      </div>

      <BottomSheet open={!!sheet()} title={sheet()?.entry ? t('food.editTitle') : t('food.formTitle')} onClose={() => setSheet(null)}>
        <Show when={sheet()} keyed>
          {(s) => <FoodForm entry={s.entry} slot={s.slot} date={activeDate()} recent={recent()} onDone={() => setSheet(null)} />}
        </Show>
      </BottomSheet>
    </>
  );
};

export default FoodView;
