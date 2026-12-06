import { For, type Component } from 'solid-js';

import Switch from '@/components/atoms/Switch';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { useSaveSettings } from '@/services/queries';
import { MEAL_SLOTS, type MealSlot, type Settings } from '@/services/schema';
import { groupClass } from './SettingsView';

/** Which meals the user eats. Saves on each toggle; the last checked meal can't be unchecked. */
const MealsForm: Component<{ settings: Settings }> = (props) => {
  const save = useSaveSettings();
  const toggle = (slot: MealSlot, on: boolean) => {
    const meals = MEAL_SLOTS.filter((m) => (m === slot ? on : props.settings.meals.includes(m)));
    save.mutateAsync({ ...props.settings, meals }).then(
      () => showToast(t('common.saved')),
      () => showToast(t('common.saveFailed'), 'error'),
    );
  };

  return (
    <fieldset>
      <legend class="sr-only">{t('settings.mealsTitle')}</legend>
      <ul class={groupClass}>
        <For each={MEAL_SLOTS}>
          {(slot) => {
            const checked = () => props.settings.meals.includes(slot);
            return (
              <li class="flex min-h-14 items-center gap-3 pr-1 pl-4">
                <span class="flex-1 font-medium">{tk(`common.slots.${slot}`)}</span>
                <Switch
                  checked={checked()}
                  label={tk(`common.slots.${slot}`)}
                  disabled={save.isPending || (checked() && props.settings.meals.length === 1)}
                  onChange={(on) => toggle(slot, on)}
                />
              </li>
            );
          }}
        </For>
      </ul>
      <p class="mt-2 px-1 text-xs text-muted">{t('settings.mealsMin')}</p>
    </fieldset>
  );
};

export default MealsForm;
