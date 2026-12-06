import { For, Show, type Component } from 'solid-js';
import { createForm } from '@tanstack/solid-form';

import Button from '@/components/atoms/Button';
import Select from '@/components/atoms/Select';
import FormField from '@/components/molecules/FormField';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { inputNum, num } from '@/lib/format';
import { useSaveEntry } from '@/services/queries';
import { MEAL_SLOTS, type FoodEntry, type MealSlot } from '@/services/schema';
import { foodForm } from '../schema';

type Props = { entry?: FoodEntry; slot: MealSlot; date: string; recent: FoodEntry[]; onDone: () => void };

const FoodForm: Component<Props> = (props) => {
  const save = useSaveEntry('foods');
  const form = createForm(() => ({
    defaultValues: {
      date: props.entry?.date ?? props.date,
      slot: props.entry?.slot ?? props.slot,
      name: props.entry?.name ?? '',
      kcal: props.entry ? String(props.entry.kcal) : '',
      proteinG: inputNum(props.entry?.proteinG),
    },
    validators: { onChange: foodForm },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({ id: props.entry?.id, ...foodForm.parse(value) });
        showToast(t('common.saved'));
        props.onDone();
      } catch {
        showToast(t('common.saveFailed'), 'error');
      }
    },
  }));

  // Quick add: fill from a recently logged food (the "favourites" of V1, no separate list to maintain).
  const fill = (f: FoodEntry) => {
    form.setFieldValue('name', f.name);
    form.setFieldValue('kcal', String(f.kcal));
    form.setFieldValue('proteinG', inputNum(f.proteinG));
  };

  return (
    <form
      class="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <Show when={!props.entry && props.recent.length}>
        <div>
          <p class="text-sm font-medium">{t('food.recent')}</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <For each={props.recent}>
              {(f) => (
                <button type="button" onClick={() => fill(f)} class="min-h-9 rounded-full bg-surface-muted px-3 text-sm font-medium hover:bg-border">
                  {f.name} <span class="tabular text-muted">· {num(f.kcal)}</span>
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>
      <div class="grid grid-cols-2 gap-3">
        <form.Field name="slot">
          {(f) => (
            <Select label={t('food.slot')} value={f().state.value} onChange={(e) => f().handleChange(e.currentTarget.value as MealSlot)}>
              <For each={MEAL_SLOTS}>{(slot) => <option value={slot}>{tk(`common.slots.${slot}`)}</option>}</For>
            </Select>
          )}
        </form.Field>
        <form.Field name="date">{(f) => <FormField field={f} label={t('common.date')} type="date" />}</form.Field>
      </div>
      <form.Field name="name">{(f) => <FormField field={f} label={t('food.name')} autocomplete="off" maxLength={80} />}</form.Field>
      <div class="grid grid-cols-2 gap-3">
        <form.Field name="kcal">{(f) => <FormField field={f} label={t('food.kcal')} inputmode="numeric" />}</form.Field>
        <form.Field name="proteinG">{(f) => <FormField field={f} label={t('food.proteinG')} inputmode="decimal" />}</form.Field>
      </div>
      <p class="text-xs text-muted">{t('food.note')}</p>
      <form.Subscribe selector={(s) => s.isSubmitting}>
        {(busy) => <Button type="submit" disabled={busy()}>{busy() ? t('common.saving') : t('common.save')}</Button>}
      </form.Subscribe>
    </form>
  );
};

export default FoodForm;
