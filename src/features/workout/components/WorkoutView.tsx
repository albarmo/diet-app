import { Show, type Component } from 'solid-js';

import WorkoutChecklist from '@/components/organisms/WorkoutChecklist';
import { dayStatus } from '@/lib/calc';
import { today } from '@/lib/dates';
import { useEntries, useSettings } from '@/services/queries';
import type { Settings } from '@/services/schema';
import ActivityList from './ActivityList';
import CoreMoves from './CoreMoves';
import WorkoutHeader from './WorkoutHeader';

/** Every workout, always for today; other days are ticked off from the Today page. */
const WorkoutView: Component = () => {
  const settings = useSettings();
  const workouts = useEntries('workouts');
  const phaseIndex = (s: Settings) => {
    const d = dayStatus(s, today());
    return d.status === 'active' ? d.phaseIndex : 0;
  };

  return (
    <Show when={settings.data} keyed>
      {(s) => (
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          <div class="grid min-w-0 grid-cols-1 gap-6">
            <WorkoutHeader settings={s} workouts={workouts.data ?? []} />
            <CoreMoves phaseIndex={phaseIndex(s)} />
            <WorkoutChecklist all settings={s} date={today()} workouts={workouts.data ?? []} />
          </div>
          <ActivityList workouts={workouts.data ?? []} />
        </div>
      )}
    </Show>
  );
};

export default WorkoutView;
