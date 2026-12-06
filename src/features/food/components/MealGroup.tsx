import { For, Show, type Component } from 'solid-js';
import { Plus } from 'lucide-solid';

import Card from '@/components/atoms/Card';
import EntryRow from '@/components/molecules/EntryRow';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { totals } from '@/lib/calc';
import { num } from '@/lib/format';
import { useDeleteEntry } from '@/services/queries';
import type { FoodEntry, MealSlot } from '@/services/schema';

type Props = { slot: MealSlot; entries: FoodEntry[]; onAdd: () => void; onEdit: (entry: FoodEntry) => void };

const MealGroup: Component<Props> = (props) => {
  const remove = useDeleteEntry('foods');
  const label = () => tk(`common.slots.${props.slot}`);
  const sub = () => totals(props.entries);

  return (
    <Card class="py-4">
      <div class="flex items-center gap-2">
        <h2 class="min-w-0 flex-1 font-display text-2xl leading-none">{label()}</h2>
        <Show when={props.entries.length}>
          <span class="tabular text-sm text-muted">
            {num(sub().kcal)} {t('common.kcal')} · {num(sub().proteinG, sub().proteinG % 1 ? 1 : 0)} {t('common.g')}
          </span>
        </Show>
        <button
          type="button"
          onClick={props.onAdd}
          aria-label={t('food.addTo', { slot: label() })}
          class="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold hover:bg-surface-muted"
        >
          <Plus size={18} aria-hidden="true" />
          {t('food.add')}
        </button>
      </div>
      <Show when={props.entries.length} fallback={<p class="text-sm text-muted">{t('food.empty')}</p>}>
        <ul class="mt-1 divide-y divide-border">
          <For each={props.entries}>
            {(f) => (
              <EntryRow
                title={f.name}
                value={`${num(f.kcal)} ${t('common.kcal')} · ${num(f.proteinG, f.proteinG % 1 ? 1 : 0)} ${t('common.g')}`}
                onEdit={() => props.onEdit(f)}
                onDelete={() => remove.mutateAsync(f.id).then(() => showToast(t('common.deleted')), () => showToast(t('common.saveFailed'), 'error'))}
              />
            )}
          </For>
        </ul>
      </Show>
    </Card>
  );
};

export default MealGroup;
