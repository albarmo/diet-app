import { For, type Component } from 'solid-js';

import { t, tk } from '@/i18n';
import { strengthRoutine, type Exercise } from '@/lib/exercises';

const dose = (x: Exercise) =>
  x.seconds
    ? t('common.setsSeconds', { sets: x.sets, s: x.seconds })
    : t(x.perSide ? 'common.setsRepsSide' : 'common.setsReps', { sets: x.sets, reps: x.reps ?? 0 });

/** The exercises inside a strength session for a phase, with sets × reps and a safety note. */
const ExerciseList: Component<{ phaseIndex: number; class?: string }> = (props) => (
  <div class={props.class}>
    <ol class="grid gap-1.5 text-sm sm:grid-cols-2">
      <For each={strengthRoutine(props.phaseIndex)}>
        {(x) => (
          <li class="flex items-center justify-between gap-2 rounded-md bg-surface-muted px-3 py-2">
            <span class="font-medium">{tk(`common.exercises.${x.key}`)}</span>
            <span class="tabular shrink-0 text-muted">{dose(x)}</span>
          </li>
        )}
      </For>
    </ol>
    <p class="mt-2 text-xs text-muted">{t('common.exerciseNote')}</p>
  </div>
);

export default ExerciseList;
