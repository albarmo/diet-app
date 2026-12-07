import { createSignal, For, Show, type Component } from 'solid-js';
import { Check } from 'lucide-solid';

import Section from '@/components/molecules/Section';
import { useMealToggle } from '@/components/organisms/MealChecklist';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { dayStatus, mealTargets } from '@/lib/calc';
import { today } from '@/lib/dates';
import { formatDate, num } from '@/lib/format';
import { menuFor, menusFor } from '@/lib/menus';
import { useEntries, useSaveEntry } from '@/services/queries';
import { MEAL_SLOTS, type MealSlot, type FoodEntry, type Settings } from '@/services/schema';

type Props = { settings: Settings; foods: FoodEntry[] };

/** Today's menus, one meal at a time: the chosen menu as a big card to tick off, and the others to swap it for. */
const MenuLibrary: Component<Props> = (props) => {
  const picks = useEntries('picks');
  const savePick = useSaveEntry('picks');
  const saveFood = useSaveEntry('foods');
  const meal = useMealToggle();
  const busy = () => savePick.isPending || saveFood.isPending || meal.busy();

  const slots = () => MEAL_SLOTS.filter((s) => props.settings.meals.includes(s));
  const eaten = (s: MealSlot) => props.foods.filter((f) => f.slot === s);
  // Opens on the next meal, then stays put: ticking a meal off must not move the page to another one.
  const [slot, setSlot] = createSignal(slots().find((s) => !eaten(s).length) ?? slots()[0]);

  const target = () => mealTargets(props.settings, today())?.find((m) => m.slot === slot());
  const menus = () => menusFor(slot(), target()?.kcal);
  const name = () => eaten(slot())[0]?.name ?? menuFor(slot(), props.settings.startDate, today(), picks.data ?? []);
  const current = () => menus().find((m) => m.name === name());
  const done = () => eaten(slot()).length > 0;

  // A meal already ticked off keeps its own name, so correct that too.
  const choose = (menu: string) => {
    const entry = eaten(slot())[0];
    const index = menus().findIndex((m) => m.name === menu);
    Promise.all([
      savePick.mutateAsync({ id: `${today()}:${slot()}`, date: today(), slot: slot(), menu: index }),
      entry && saveFood.mutateAsync({ ...entry, name: menu }),
    ]).then(
      () => showToast(t('common.saved')),
      () => showToast(t('common.saveFailed'), 'error'),
    );
  };

  return (
    <div class="grid min-w-0 gap-4">
      <div role="group" aria-label={t('food.chooseMeal')} class="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        <For each={slots()}>
          {(s) => (
            <button
              type="button"
              aria-pressed={slot() === s}
              onClick={(e) => {
                setSlot(s);
                e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' });
              }}
              class="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold text-muted ring-1 ring-border transition-[scale] duration-150 ease-out active:scale-[0.97] aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {tk(`common.slots.${s}`)}
              <Show when={eaten(s).length}>
                <Check size={16} aria-label={t('common.done')} />
              </Show>
            </button>
          )}
        </For>
      </div>

      <section class="rounded-3xl bg-linear-to-br from-ink to-[#2a2a30] p-5 text-white ring-1 ring-white/10">
        <h2 class="font-display text-[32px] leading-[1.05] text-balance">{name()}</h2>
        <Show when={current()}>
          {(m) => (
            <>
              <p class="tabular mt-2 font-semibold text-white/80">{t('common.mealTarget', { kcal: num(m().kcal), protein: m().proteinG })}</p>
              <ul class="tabular mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-white/15 pt-4 text-sm">
                <For each={m().portions}>{(p) => <li>{p}</li>}</For>
              </ul>
              <p class="mt-4 text-xs text-white/70">{t('food.portionNote')}</p>
            </>
          )}
        </Show>
        <Show
          when={target()}
          fallback={
            <p class="mt-4 text-sm font-semibold">
              {dayStatus(props.settings, today()).status === 'before' ? t('common.planStarts', { date: formatDate(props.settings.startDate) }) : t('common.noTarget')}
            </p>
          }
        >
          <button
            type="button"
            aria-pressed={done()}
            disabled={busy()}
            onClick={() => meal.toggle(today(), slot(), eaten(slot()), name())}
            class="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-lime px-5 font-bold text-ink transition-[scale] duration-150 ease-out active:scale-[0.97] disabled:cursor-wait aria-pressed:bg-white/15 aria-pressed:text-white"
          >
            <Show when={done()} fallback={t('food.markEaten')}>
              <Check size={20} class="text-lime" aria-hidden="true" />
              {t('food.eaten')}
            </Show>
          </button>
        </Show>
      </section>

      <Section title={t('food.otherMenus')}>
        <ul class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
          <For each={menus().filter((m) => m.name !== name())}>
            {(m) => (
              <li>
                <button
                  type="button"
                  disabled={!target() || busy()}
                  onClick={() => choose(m.name)}
                  class="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 enabled:hover:bg-surface-muted/60 enabled:active:bg-surface-muted"
                >
                  <span class="min-w-0 flex-1">
                    <span class="block font-semibold">{m.name}</span>
                    <span class="tabular mt-0.5 block text-sm text-muted">{t('common.mealTarget', { kcal: num(m.kcal), protein: m.proteinG })}</span>
                  </span>
                  <Show when={target()}>
                    <span class="shrink-0 text-sm font-semibold text-primary">{t('food.use')}</span>
                  </Show>
                </button>
              </li>
            )}
          </For>
        </ul>
      </Section>
    </div>
  );
};

export default MenuLibrary;
