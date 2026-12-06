import type { Component } from 'solid-js';
import { createForm } from '@tanstack/solid-form';

import Button from '@/components/atoms/Button';
import FormField from '@/components/molecules/FormField';
import { showToast } from '@/components/organisms/Toast';
import { t } from '@/i18n';
import { inputNum } from '@/lib/format';
import { useSaveSettings } from '@/services/queries';
import type { Settings } from '@/services/schema';
import { targetsForm } from '../schema';

const TargetsForm: Component<{ settings: Settings }> = (props) => {
  const save = useSaveSettings();
  const form = createForm(() => ({
    defaultValues: {
      startKg: inputNum(props.settings.startKg),
      startDate: props.settings.startDate,
      heightCm: inputNum(props.settings.heightCm),
      proteinG: inputNum(props.settings.proteinG),
    },
    validators: { onChange: targetsForm },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({ ...props.settings, ...targetsForm.parse(value) });
        showToast(t('common.saved'));
      } catch {
        showToast(t('common.saveFailed'), 'error');
      }
    },
  }));

  return (
    <form
      class="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="startKg">{(f) => <FormField field={f} label={t('settings.startKg')} inputmode="decimal" />}</form.Field>
      <form.Field name="startDate">{(f) => <FormField field={f} label={t('settings.startDate')} type="date" />}</form.Field>
      <form.Field name="heightCm">{(f) => <FormField field={f} label={t('settings.heightCm')} inputmode="decimal" />}</form.Field>
      <form.Field name="proteinG">{(f) => <FormField field={f} label={t('settings.proteinG')} inputmode="decimal" />}</form.Field>
      <form.Subscribe selector={(s) => s.isSubmitting}>
        {(busy) => (
          <Button type="submit" disabled={busy()} class="sm:col-span-2 sm:justify-self-start">
            {busy() ? t('common.saving') : t('common.save')}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
};

export default TargetsForm;
