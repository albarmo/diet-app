import { For, type Component } from 'solid-js';

import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { useSaveSettings } from '@/services/queries';
import { MEAL_SLOTS, type MealSlot, type Settings } from '@/services/schema';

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
      <ul class="grid gap-1 sm:grid-cols-2">
        <For each={MEAL_SLOTS}>
          {(slot) => {
            const checked = () => props.settings.meals.includes(slot);
            return (
              <li>
                <label class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-surface-muted has-disabled:cursor-default">
                  <input
                    type="checkbox"
                    class="size-5 accent-(--primary)"
                    checked={checked()}
                    disabled={save.isPending || (checked() && props.settings.meals.length === 1)}
                    onChange={(e) => toggle(slot, e.currentTarget.checked)}
                  />
                  <span class="text-sm font-medium">{tk(`common.slots.${slot}`)}</span>
                </label>
              </li>
            );
          }}
        </For>
      </ul>
      <p class="mt-2 text-xs text-muted">{t('settings.mealsMin')}</p>
    </fieldset>
  );
};

export default MealsForm;
