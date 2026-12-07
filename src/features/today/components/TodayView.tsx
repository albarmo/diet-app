import { createMemo, Show, type Component } from 'solid-js';

import DateHeader from '@/components/molecules/DateHeader';
import WeekStrip from '@/components/molecules/WeekStrip';
import FastingCard from '@/components/organisms/FastingCard';
import MealChecklist from '@/components/organisms/MealChecklist';
import WorkoutChecklist from '@/components/organisms/WorkoutChecklist';
import { t } from '@/i18n';
import { dayPlan, latestOnOrBefore, mealTargets, onDate } from '@/lib/calc';
import { today } from '@/lib/dates';
import { formatDate } from '@/lib/format';
import { useEntries, useSettings } from '@/services/queries';
import type { Settings } from '@/services/schema';
import { activeDate, setActiveDate } from '@/store/activeDate';
import TodayHero from './TodayHero';
import TodaySummary from './TodaySummary';

const TodayView: Component = () => {
  const settings = useSettings();
  const weights = useEntries('weights');
  const foods = useEntries('foods');
  const workouts = useEntries('workouts');

  // What's planned on a date and how much of it is ticked off.
  const counts = (s: Settings, date: string) => {
    const slots = mealTargets(s, date)?.map((m) => m.slot) ?? [];
    const eaten = new Set(onDate(foods.data ?? [], date).map((f) => f.slot));
    const plan = dayPlan(s, date, workouts.data ?? []);
    return {
      meals: { done: slots.filter((m) => eaten.has(m)).length, total: slots.length },
      workouts: { done: plan.filter((p) => p.doneOnDate).length, total: plan.length },
    };
  };
  const lastWeight = createMemo(() => latestOnOrBefore(weights.data ?? [], activeDate()));

  return (
    <Show when={settings.data} keyed>
      {(s) => {
        const day = () => counts(s, activeDate());
        const progress = (date: string) => {
          const c = counts(s, date);
          const total = c.meals.total + c.workouts.total;
          return total ? (c.meals.done + c.workouts.done) / total : null;
        };
        return (
          <>
            <DateHeader
              title={activeDate() === today() ? t('today.title') : formatDate(activeDate(), { weekday: 'long' })}
              eyebrow={formatDate(activeDate(), activeDate() === today() ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' })}
              value={activeDate()}
              onChange={setActiveDate}
            />

            <WeekStrip startDate={s.startDate} value={activeDate()} onChange={setActiveDate} progress={progress} />
            <div class="mb-5">
              <WorkoutChecklist settings={s} date={activeDate()} workouts={workouts.data ?? []} />
            </div>
            <Show when={s.fasting.method !== 'off'}>
              <div class="mb-5">
                <FastingCard settings={s} />
              </div>
            </Show>
            <div class="mb-5">
              <MealChecklist settings={s} date={activeDate()} foods={onDate(foods.data ?? [], activeDate())} />
            </div>
            <TodayHero settings={s} date={activeDate()} workouts={workouts.data ?? []} onViewFirstDay={() => setActiveDate(s.startDate)} />
            <TodaySummary meals={day().meals} workouts={day().workouts} weight={lastWeight()} />
          </>
        );
      }}
    </Show>
  );
};

export default TodayView;
