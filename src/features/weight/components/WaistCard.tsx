import { Show, type Component } from 'solid-js';

import { t } from '@/i18n';
import { formatDate, num } from '@/lib/format';
import type { WeightEntry } from '@/services/schema';

// Separate from kg on purpose: centimetres never share an axis with weight.
const WaistCard: Component<{ weights: WeightEntry[] }> = (props) => {
  const measured = () => props.weights.filter((w) => w.waistCm !== undefined);
  return (
    <Show when={measured().length} fallback={<p class="text-sm text-muted">{t('weight.waistEmpty')}</p>}>
      {(() => {
        const first = measured()[0];
        const last = measured().at(-1)!;
        const diff = last.waistCm! - first.waistCm!;
        return (
          <>
            <p class="tabular font-display text-5xl leading-none">
              {num(last.waistCm!, last.waistCm! % 1 ? 1 : 0)}
              <span class="ml-1 font-sans text-base font-semibold normal-case text-muted">cm</span>
            </p>
            <p class="mt-1 text-sm text-muted">{formatDate(last.date)}</p>
            <Show when={measured().length > 1}>
              <p class="mt-1 text-sm">{t('weight.waistChange', { diff: `${diff > 0 ? '+' : ''}${num(diff, 1)}`, date: formatDate(first.date) })}</p>
            </Show>
          </>
        );
      })()}
    </Show>
  );
};

export default WaistCard;
