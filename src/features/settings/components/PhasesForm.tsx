import { createSignal, For, Show, type Component } from 'solid-js';
import { createForm } from '@tanstack/solid-form';

import Button from '@/components/atoms/Button';
import FormField from '@/components/molecules/FormField';
import { showToast } from '@/components/organisms/Toast';
import { t } from '@/i18n';
import { addDays } from '@/lib/dates';
import { formatDate, inputNum } from '@/lib/format';
import { useSaveSettings } from '@/services/queries';
import type { Settings } from '@/services/schema';
import { phasesForm } from '../schema';
import { groupClass } from './SettingsView';

// shortcut: edits the existing phases only (no add/remove); add that when a 4th phase is needed.
const PhasesForm: Component<{ settings: Settings }> = (props) => {
  const save = useSaveSettings();
  const [orderError, setOrderError] = createSignal(false);
  const form = createForm(() => ({
    defaultValues: {
      phases: props.settings.phases.map((p) => ({ endWeek: String(p.endWeek), endKg: inputNum(p.endKg), kcal: String(p.kcal) })),
    },
    validators: { onChange: phasesForm },
    onSubmit: async ({ value }) => {
      const { phases } = phasesForm.parse(value);
      const ordered = phases.every((p, i) => i === 0 || p.endWeek > phases[i - 1].endWeek);
      setOrderError(!ordered);
      if (!ordered) return;
      try {
        // Keep each phase's activity plan; only the numbers are edited here.
        await save.mutateAsync({ ...props.settings, phases: phases.map((p, i) => ({ ...props.settings.phases[i], ...p })) });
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
      <For each={props.settings.phases}>
        {(phase, i) => (
          <fieldset>
            <legend class="mb-2 px-1 font-semibold">
              {t('settings.phaseLabel', { n: i() + 1 })}
              <span class="ml-2 text-sm font-normal text-muted">
                {t('settings.endsOn', { date: formatDate(addDays(props.settings.startDate, phase.endWeek * 7)) })}
              </span>
            </legend>
            <div class={groupClass}>
              <form.Field name={`phases[${i()}].endWeek`}>{(f) => <FormField variant="row" field={f} label={t('settings.endWeek')} inputmode="numeric" />}</form.Field>
              <form.Field name={`phases[${i()}].endKg`}>{(f) => <FormField variant="row" field={f} label={t('settings.endKg')} inputmode="decimal" />}</form.Field>
              <form.Field name={`phases[${i()}].kcal`}>{(f) => <FormField variant="row" field={f} label={t('settings.kcal')} inputmode="numeric" />}</form.Field>
            </div>
          </fieldset>
        )}
      </For>
      <Show when={orderError()}>
        <p role="alert" class="text-sm font-medium text-danger">{t('common.errors.phases')}</p>
      </Show>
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

export default PhasesForm;
