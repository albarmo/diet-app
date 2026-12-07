import { createSignal, For, Match, Show, Switch, type Component } from 'solid-js';
import { Search, X } from 'lucide-solid';

import { t } from '@/i18n';
import { num } from '@/lib/format';
import { useFoodSearch } from '@/services/foodSearch';

const note = 'mt-3 px-1 text-sm text-white/70';

/**
 * Search bar of the food hero (white on dark): calories and protein of any food in FatSecret's database.
 * For reference only: nothing is logged.
 */
const FoodSearch: Component = () => {
  let input!: HTMLInputElement;
  const [q, setQ] = createSignal('');
  const found = useFoodSearch(q);

  const clear = () => {
    input.value = '';
    setQ('');
    input.focus();
  };

  return (
    <div>
      <form
        role="search"
        class="flex items-center rounded-full bg-white p-1.5 text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime"
        onSubmit={(e) => {
          e.preventDefault();
          const next = input.value.trim();
          if (next === q() && found.isError) found.refetch();
          setQ(next);
        }}
      >
        <input
          ref={input}
          name="q"
          type="search"
          aria-label={t('food.searchTitle')}
          aria-describedby="food-q-hint"
          placeholder={t('food.searchTitle')}
          maxLength={60}
          required
          enterkeyhint="search"
          autocomplete="off"
          class="min-h-11 w-full min-w-0 flex-1 appearance-none bg-transparent px-4 text-base font-medium outline-none placeholder:text-ink/60 [&::-webkit-search-cancel-button]:hidden"
        />
        <Show when={q()}>
          <button type="button" aria-label={t('food.clearSearch')} title={t('food.clearSearch')} onClick={clear} class="grid size-11 shrink-0 place-items-center rounded-full transition-[scale] duration-150 ease-out active:scale-[0.94]">
            <X size={20} aria-hidden="true" />
          </button>
        </Show>
        <button
          type="submit"
          aria-label={t('food.search')}
          title={t('food.search')}
          disabled={found.isFetching}
          class="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white transition-[scale] duration-150 ease-out active:scale-[0.94] disabled:opacity-50"
        >
          <Search size={20} aria-hidden="true" />
        </button>
      </form>
      <p id="food-q-hint" class="mt-2 px-1 text-xs text-white/70">{t('food.searchHint')}</p>

      <div aria-live="polite">
        <Switch>
          <Match when={found.isFetching}>
            <p class={note}>{t('food.searching')}</p>
          </Match>
          <Match when={found.isError}>
            <p class="mt-3 px-1 text-sm font-medium text-danger">{t('food.searchFailed')}</p>
          </Match>
          {/* Read data only once it is there: reading it earlier suspends the whole page. */}
          <Match when={found.isSuccess}>
            <Show when={found.data?.length} fallback={<p class={note}>{t('food.searchEmpty', { q: q() })}</p>}>
              {/* Scrolls inside the hero, so ten results don't push today's menu away. Focusable for keyboard scrolling. */}
              <ul tabindex="0" aria-label={t('food.searchTitle')} class="mt-3 max-h-72 divide-y divide-white/10 overflow-y-auto overscroll-contain rounded-2xl bg-white/10 px-4">
                <For each={found.data}>
                  {(f) => (
                    <li class="py-3">
                      <p class="font-semibold wrap-anywhere">
                        {f.name}
                        <Show when={f.brand}>
                          <span class="font-normal text-white/70"> · {f.brand}</span>
                        </Show>
                      </p>
                      <p class="tabular mt-0.5 text-sm text-white/70">{t('food.perServing', { serving: f.serving, kcal: num(f.kcal), protein: num(f.proteinG, f.proteinG % 1 ? 1 : 0) })}</p>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
            {/* FatSecret requires this link, exactly as written, wherever its data is shown. */}
            <p class="mt-3 px-1 text-xs text-white/70 [&_a]:underline [&_a]:underline-offset-4">
              <a href="https://platform.fatsecret.com">Powered by fatsecret Platform API</a>
            </p>
          </Match>
        </Switch>
      </div>
    </div>
  );
};

export default FoodSearch;
