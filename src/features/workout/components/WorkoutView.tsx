import { Show, type Component } from 'solid-js';

import DateHeader from '@/components/molecules/DateHeader';
import WeekStrip from '@/components/molecules/WeekStrip';
import WorkoutChecklist from '@/components/organisms/WorkoutChecklist';
import { t } from '@/i18n';
import { dayPlan } from '@/lib/calc';
import { useEntries, useSettings } from '@/services/queries';
import { activeDate, setActiveDate } from '@/store/activeDate';
import ActivityList from './ActivityList';

const WorkoutView: Component = () => {
  const settings = useSettings();
  const workouts = useEntries('workouts');

  return (
    <>
      <DateHeader title={t('workout.title')} value={activeDate()} onChange={setActiveDate} />
      <Show when={settings.data} keyed>
        {(s) => {
          // Share of the day's sessions done; null on rest days.
          const progress = (date: string) => {
            const plan = dayPlan(s, date, workouts.data ?? []);
            return plan.length ? plan.filter((p) => p.doneOnDate).length / plan.length : null;
          };
          return (
            <>
              <WeekStrip startDate={s.startDate} value={activeDate()} onChange={setActiveDate} progress={progress} />
              <div class="grid gap-5 lg:grid-cols-2 lg:items-start">
                <WorkoutChecklist settings={s} date={activeDate()} workouts={workouts.data ?? []} />
                <ActivityList workouts={workouts.data ?? []} />
              </div>
            </>
          );
        }}
      </Show>
    </>
  );
};

export default WorkoutView;
