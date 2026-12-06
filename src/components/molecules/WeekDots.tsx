import { For, type Component } from 'solid-js';

import Card from '@/components/atoms/Card';
import { t } from '@/i18n';
import { formatDate } from '@/lib/format';

type Day = { date: string; done: number; total: number };

/** One program week, a row per day: a dot per planned item, filled when done. Tapping a row opens that date. */
const WeekDots: Component<{ title: string; days: Day[]; active: string; onSelect: (date: string) => void }> = (props) => (
  <Card>
    <h2 class="font-display text-2xl leading-none">{props.title}</h2>
    <ul class="mt-3 flex flex-col">
      <For each={props.days}>
        {(d) => (
          <li>
            <button
              type="button"
              aria-current={d.date === props.active ? 'date' : undefined}
              aria-label={`${formatDate(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}: ${d.total ? t('common.doneOf', { done: d.done, total: d.total }) : t('common.nothingPlanned')}`}
              onClick={() => props.onSelect(d.date)}
              class="flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left text-sm transition-colors hover:bg-surface-muted aria-[current=date]:bg-surface-muted aria-[current=date]:font-bold"
            >
              <span class="w-20 shrink-0">{formatDate(d.date, { weekday: 'short', day: 'numeric' })}</span>
              <span class="flex flex-1 gap-1.5" aria-hidden="true">
                <For each={Array.from({ length: d.total }, (_, i) => i < d.done)}>
                  {(filled) => <span class={`size-2.5 rounded-full ${filled ? 'bg-chart-actual' : 'border border-control'}`} />}
                </For>
              </span>
              <span class="tabular text-muted" aria-hidden="true">{d.total ? `${d.done}/${d.total}` : '—'}</span>
            </button>
          </li>
        )}
      </For>
    </ul>
  </Card>
);

export default WeekDots;
