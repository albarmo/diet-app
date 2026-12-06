import { Show, type Component } from 'solid-js';

import DateHeader from '@/components/molecules/DateHeader';
import WeekStrip from '@/components/molecules/WeekStrip';
import FastingCard from '@/components/organisms/FastingCard';
import MealChecklist from '@/components/organisms/MealChecklist';
import { t } from '@/i18n';
import { mealTargets, onDate } from '@/lib/calc';
import { useEntries, useSettings } from '@/services/queries';
import { activeDate, setActiveDate } from '@/store/activeDate';

const FoodView: Component = () => {
  const settings = useSettings();
  const foods = useEntries('foods');

  return (
    <>
      <DateHeader title={t('food.title')} value={activeDate()} onChange={setActiveDate} />
      <Show when={settings.data} keyed>
        {(s) => {
          // Share of the day's meals ticked off; null on days without meal targets.
          const progress = (date: string) => {
            const slots = mealTargets(s, date)?.map((m) => m.slot) ?? [];
            if (!slots.length) return null;
            const eaten = new Set(onDate(foods.data ?? [], date).map((f) => f.slot));
            return slots.filter((m) => eaten.has(m)).length / slots.length;
          };
          return (
            <div class="lg:max-w-3xl">
              <WeekStrip startDate={s.startDate} value={activeDate()} onChange={setActiveDate} progress={progress} />
              <div class="mb-5">
                <FastingCard settings={s} />
              </div>
              <MealChecklist settings={s} date={activeDate()} foods={onDate(foods.data ?? [], activeDate())} />
            </div>
          );
        }}
      </Show>
    </>
  );
};

export default FoodView;
