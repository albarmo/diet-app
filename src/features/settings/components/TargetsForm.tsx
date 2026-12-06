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
import { groupClass } from './SettingsView';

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
      class="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <div class={groupClass}>
        <form.Field name="startKg">{(f) => <FormField variant="row" field={f} label={t('settings.startKg')} inputmode="decimal" />}</form.Field>
        <form.Field name="startDate">{(f) => <FormField variant="row" field={f} label={t('settings.startDate')} type="date" />}</form.Field>
        <form.Field name="heightCm">{(f) => <FormField variant="row" field={f} label={t('settings.heightCm')} inputmode="decimal" />}</form.Field>
        <form.Field name="proteinG">{(f) => <FormField variant="row" field={f} label={t('settings.proteinG')} inputmode="decimal" />}</form.Field>
      </div>
      <form.Subscribe selector={(s) => s.isSubmitting}>
        {(busy) => (
          <Button type="submit" disabled={busy()} class="min-h-12 w-full rounded-full!">
            {busy() ? t('common.saving') : t('common.save')}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
};

export default TargetsForm;
