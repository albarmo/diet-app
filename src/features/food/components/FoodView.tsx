import { createMemo, Show, type Component } from 'solid-js';

import DateSelector from '@/components/molecules/DateSelector';
import PageHeader from '@/components/molecules/PageHeader';
import WeekDots from '@/components/molecules/WeekDots';
import MealChecklist from '@/components/organisms/MealChecklist';
import { t } from '@/i18n';
import { mealTargets, onDate } from '@/lib/calc';
import { addDays, weekBounds } from '@/lib/dates';
import { useEntries, useSettings } from '@/services/queries';
import { activeDate, setActiveDate } from '@/store/activeDate';

const FoodView: Component = () => {
  const settings = useSettings();
  const foods = useEntries('foods');
  const day = createMemo(() => onDate(foods.data ?? [], activeDate()));
  const week = createMemo(() => {
    const s = settings.data;
    if (!s) return [];
    const { from } = weekBounds(s.startDate, activeDate());
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(from, i);
      const slots = mealTargets(s, date)?.map((m) => m.slot) ?? [];
      const eaten = new Set(onDate(foods.data ?? [], date).map((f) => f.slot));
      return { date, total: slots.length, done: slots.filter((m) => eaten.has(m)).length };
    });
  });

  return (
    <>
      <PageHeader title={t('food.title')} action={<DateSelector value={activeDate()} onChange={setActiveDate} />} />
      <Show when={settings.data} keyed>
        {(s) => (
          <div class="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
            <MealChecklist settings={s} date={activeDate()} foods={day()} />
            <WeekDots title={t('food.weekTitle')} days={week()} active={activeDate()} onSelect={setActiveDate} />
          </div>
        )}
      </Show>
    </>
  );
};

export default FoodView;
