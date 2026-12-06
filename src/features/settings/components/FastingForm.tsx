import { For, Show, type Component } from 'solid-js';
import { Check } from 'lucide-solid';

import Input from '@/components/atoms/Input';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { useSaveSettings } from '@/services/queries';
import { FASTING_METHODS, settingsSchema, type Settings } from '@/services/schema';
import { groupClass } from './SettingsView';

/** Eating window: off, 14:10 or 16:8, and when it opens. Saves on each change. */
const FastingForm: Component<{ settings: Settings }> = (props) => {
  const save = useSaveSettings();
  const update = (fasting: Partial<Settings['fasting']>) => {
    const parsed = settingsSchema.safeParse({ ...props.settings, fasting: { ...props.settings.fasting, ...fasting } });
    if (!parsed.success) return showToast(t('common.errors.time'), 'error');
    save.mutateAsync(parsed.data).then(
      () => showToast(t('common.saved')),
      () => showToast(t('common.saveFailed'), 'error'),
    );
  };

  return (
    <div class="grid gap-4">
      <fieldset>
        <legend class="sr-only">{t('settings.fastingTitle')}</legend>
        <div class={groupClass}>
          <For each={FASTING_METHODS}>
            {(m) => (
              <label class="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2 transition-colors duration-150 hover:bg-surface-muted/60 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-focus">
                <input
                  type="radio"
                  name="fasting-method"
                  class="sr-only"
                  checked={props.settings.fasting.method === m}
                  disabled={save.isPending}
                  onChange={() => update({ method: m })}
                />
                <span class="min-w-0 flex-1">
                  <span class="block font-medium">{tk(`settings.fastingMethods.${m}`)}</span>
                  <span class="block text-sm text-muted">{tk(`settings.fastingHints.${m}`)}</span>
                </span>
                <Show when={props.settings.fasting.method === m}>
                  <Check size={20} class="shrink-0 text-chart-actual" aria-hidden="true" />
                </Show>
              </label>
            )}
          </For>
        </div>
      </fieldset>

      <Show when={props.settings.fasting.method !== 'off'}>
        <div class={groupClass}>
          <Input
            variant="row"
            type="time"
            label={t('settings.opensAt')}
            value={props.settings.fasting.opensAt}
            onChange={(e) => update({ opensAt: e.currentTarget.value })}
          />
        </div>
      </Show>

      <p class="px-1 text-xs text-muted">{t('settings.fastingCaution')}</p>
    </div>
  );
};

export default FastingForm;
