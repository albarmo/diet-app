import { Show, type Component } from 'solid-js';

import FastingCard from '@/components/organisms/FastingCard';
import { onDate } from '@/lib/calc';
import { today } from '@/lib/dates';
import { useEntries, useSettings } from '@/services/queries';
import FoodHeader from './FoodHeader';
import MenuLibrary from './MenuLibrary';

/** Food search, menus and eating window, always for today; other days are ticked off from the Today page. */
const FoodView: Component = () => {
  const settings = useSettings();
  const foods = useEntries('foods');
  const eaten = () => onDate(foods.data ?? [], today());

  return (
    <Show when={settings.data} keyed>
      {(s) => (
        <div class="grid gap-6 lg:grid-cols-2 lg:items-start">
          <FoodHeader settings={s} foods={eaten()} />
          <div class="grid min-w-0 gap-6">
            <MenuLibrary settings={s} foods={eaten()} />
            <FastingCard settings={s} />
          </div>
        </div>
      )}
    </Show>
  );
};

export default FoodView;
