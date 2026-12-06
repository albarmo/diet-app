import { createMemo, Show, type Component } from 'solid-js';

import DateSelector from '@/components/molecules/DateSelector';
import PageHeader from '@/components/molecules/PageHeader';
import WeekDots from '@/components/molecules/WeekDots';
import WorkoutChecklist from '@/components/organisms/WorkoutChecklist';
import ActivityList from './ActivityList';
import { t } from '@/i18n';
import { dayPlan } from '@/lib/calc';
import { addDays, weekBounds } from '@/lib/dates';
import { useEntries, useSettings } from '@/services/queries';
import { activeDate, setActiveDate } from '@/store/activeDate';

const WorkoutView: Component = () => {
  const settings = useSettings();
  const workouts = useEntries('workouts');
  const week = createMemo(() => {
    const s = settings.data;
    if (!s) return [];
    const { from } = weekBounds(s.startDate, activeDate());
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(from, i);
      const plan = dayPlan(s, date, workouts.data ?? []);
      return { date, total: plan.length, done: plan.filter((p) => p.doneOnDate).length };
    });
  });

  return (
    <>
      <PageHeader title={t('workout.title')} action={<DateSelector value={activeDate()} onChange={setActiveDate} />} />
      <Show when={settings.data} keyed>
        {(s) => (
          <div class="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
            <div class="grid min-w-0 gap-5">
              <WorkoutChecklist settings={s} date={activeDate()} workouts={workouts.data ?? []} />
              <ActivityList workouts={workouts.data ?? []} />
            </div>
            <WeekDots title={t('workout.weekTitle')} days={week()} active={activeDate()} onSelect={setActiveDate} />
          </div>
        )}
      </Show>
    </>
  );
};

export default WorkoutView;
