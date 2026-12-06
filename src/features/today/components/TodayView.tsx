import { createMemo, Show, type Component } from 'solid-js';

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
import WeekStrip from './WeekStrip';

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
            <header class="mb-4 flex items-end justify-between gap-3">
              <div class="min-w-0">
                <p class="text-sm font-semibold text-muted">{formatDate(activeDate(), activeDate() === today() ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' })}</p>
                <h1 class="font-display text-4xl leading-none">{activeDate() === today() ? t('today.title') : formatDate(activeDate(), { weekday: 'long' })}</h1>
              </div>
              <Show when={activeDate() !== today()}>
                <button
                  type="button"
                  onClick={() => setActiveDate(today())}
                  class="min-h-11 shrink-0 rounded-full bg-surface px-4 text-sm font-semibold ring-1 ring-border transition-[scale] duration-150 ease-out active:scale-[0.96]"
                >
                  {t('common.today')}
                </button>
              </Show>
            </header>

            <WeekStrip startDate={s.startDate} value={activeDate()} onChange={setActiveDate} progress={progress} />
            <TodayHero settings={s} date={activeDate()} workouts={workouts.data ?? []} onViewFirstDay={() => setActiveDate(s.startDate)} />
            <TodaySummary meals={day().meals} workouts={day().workouts} weight={lastWeight()} />

            <div class="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
              <MealChecklist settings={s} date={activeDate()} foods={onDate(foods.data ?? [], activeDate())} />
              <WorkoutChecklist settings={s} date={activeDate()} workouts={workouts.data ?? []} />
            </div>
          </>
        );
      }}
    </Show>
  );
};

export default TodayView;
