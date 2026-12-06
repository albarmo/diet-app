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
      <ul class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
        <For each={MEAL_SLOTS}>
          {(slot) => {
            const checked = () => props.settings.meals.includes(slot);
            return (
              <li>
                <label class="flex min-h-12 cursor-pointer items-center gap-3 px-4 transition-colors duration-150 hover:bg-surface-muted/60 has-disabled:cursor-default">
                  <input
                    type="checkbox"
                    class="size-5 accent-(--primary)"
                    checked={checked()}
                    disabled={save.isPending || (checked() && props.settings.meals.length === 1)}
                    onChange={(e) => toggle(slot, e.currentTarget.checked)}
                  />
                  <span class="font-medium">{tk(`common.slots.${slot}`)}</span>
                </label>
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
