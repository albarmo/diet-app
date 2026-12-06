import { For, type Component } from 'solid-js';

import EntryRow from '@/components/molecules/EntryRow';
import { showToast } from '@/components/organisms/Toast';
import { t } from '@/i18n';
import { formatDate, num } from '@/lib/format';
import { useDeleteEntry } from '@/services/queries';
import type { WeightEntry } from '@/services/schema';

const WeightHistory: Component<{ weights: WeightEntry[]; onEdit: (entry: WeightEntry) => void }> = (props) => {
  const remove = useDeleteEntry('weights');
  const newestFirst = () => props.weights.map((w, i) => ({ w, prev: props.weights[i - 1] })).reverse();

  return (
    <ul class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
      <For each={newestFirst()}>
        {({ w, prev }) => {
          const diff = prev ? w.kg - prev.kg : null;
          const meta = [
            w.waistCm !== undefined ? `${t('weight.waistTitle')} ${num(w.waistCm, w.waistCm % 1 ? 1 : 0)} cm` : null,
            diff !== null ? t('weight.change', { diff: `${diff > 0 ? '+' : ''}${num(diff, 1)}` }) : null,
          ].filter(Boolean).join(' · ');
          return (
            <EntryRow
              title={formatDate(w.date)}
              meta={meta || undefined}
              value={`${num(w.kg, 1)} kg`}
              onEdit={() => props.onEdit(w)}
              onDelete={() => remove.mutateAsync(w.id).then(() => showToast(t('common.deleted')), () => showToast(t('common.saveFailed'), 'error'))}
            />
          );
        }}
      </For>
    </ul>
  );
};

export default WeightHistory;
