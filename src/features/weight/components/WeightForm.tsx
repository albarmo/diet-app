import type { Component } from 'solid-js';
import { createForm } from '@tanstack/solid-form';

import Button from '@/components/atoms/Button';
import FormField from '@/components/molecules/FormField';
import { showToast } from '@/components/organisms/Toast';
import { t } from '@/i18n';
import { inputNum } from '@/lib/format';
import { useSaveEntry } from '@/services/queries';
import type { WeightEntry } from '@/services/schema';
import { weightForm } from '../schema';

const WeightForm: Component<{ entry?: WeightEntry; date: string; onDone: () => void }> = (props) => {
  const save = useSaveEntry('weights');
  const form = createForm(() => ({
    defaultValues: {
      date: props.entry?.date ?? props.date,
      kg: inputNum(props.entry?.kg),
      waistCm: inputNum(props.entry?.waistCm),
    },
    validators: { onChange: weightForm },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({ id: props.entry?.id, ...weightForm.parse(value) });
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
      <form.Field name="date">{(f) => <FormField field={f} label={t('common.date')} type="date" />}</form.Field>
      <form.Field name="kg">{(f) => <FormField field={f} label={t('weight.kg')} inputmode="decimal" autofocus />}</form.Field>
      <form.Field name="waistCm">
        {(f) => <FormField field={f} label={t('weight.waist')} hint={t('weight.waistHint')} inputmode="decimal" />}
      </form.Field>
      <form.Subscribe selector={(s) => s.isSubmitting}>
        {(busy) => <Button type="submit" disabled={busy()}>{busy() ? t('common.saving') : t('common.save')}</Button>}
      </form.Subscribe>
    </form>
  );
};

export default WeightForm;
