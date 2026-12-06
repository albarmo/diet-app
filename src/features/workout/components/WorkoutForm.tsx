import { For, type Component } from 'solid-js';
import { createForm } from '@tanstack/solid-form';

import Button from '@/components/atoms/Button';
import Select from '@/components/atoms/Select';
import FormField from '@/components/molecules/FormField';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { useSaveEntry } from '@/services/queries';
import { WORKOUT_KINDS, type WorkoutEntry, type WorkoutKind } from '@/services/schema';
import { workoutForm } from '../schema';

const WorkoutForm: Component<{ entry?: WorkoutEntry; date: string; onDone: () => void }> = (props) => {
  const save = useSaveEntry('workouts');
  const form = createForm(() => ({
    defaultValues: {
      date: props.entry?.date ?? props.date,
      kind: props.entry?.kind ?? ('walk' as WorkoutKind),
      minutes: props.entry ? String(props.entry.minutes) : '',
      steps: props.entry?.steps === undefined ? '' : String(props.entry.steps),
      note: props.entry?.note ?? '',
    },
    validators: { onChange: workoutForm },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({ id: props.entry?.id, ...workoutForm.parse(value) });
        showToast(t('common.saved'));
        props.onDone();
      } catch {
        showToast(t('common.saveFailed'), 'error');
      }
    },
  }));

  return (
    <form
      class="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <div class="grid grid-cols-2 gap-3">
        <form.Field name="kind">
          {(f) => (
            <Select label={t('workout.kind')} value={f().state.value} onChange={(e) => f().handleChange(e.currentTarget.value as WorkoutKind)}>
              <For each={WORKOUT_KINDS}>{(kind) => <option value={kind}>{tk(`common.kinds.${kind}`)}</option>}</For>
            </Select>
          )}
        </form.Field>
        <form.Field name="date">{(f) => <FormField field={f} label={t('common.date')} type="date" />}</form.Field>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <form.Field name="minutes">{(f) => <FormField field={f} label={t('workout.minutesField')} inputmode="numeric" />}</form.Field>
        <form.Field name="steps">{(f) => <FormField field={f} label={t('workout.stepsField')} inputmode="numeric" />}</form.Field>
      </div>
      <form.Field name="note">{(f) => <FormField field={f} label={t('workout.note')} maxLength={200} />}</form.Field>
      <form.Subscribe selector={(s) => s.isSubmitting}>
        {(busy) => <Button type="submit" disabled={busy()}>{busy() ? t('common.saving') : t('common.save')}</Button>}
      </form.Subscribe>
    </form>
  );
};

export default WorkoutForm;
