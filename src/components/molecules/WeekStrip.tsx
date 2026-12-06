import { For, type Component } from 'solid-js';
import { CalendarDays, Check, ChevronLeft, ChevronRight } from 'lucide-solid';

import IconButton from '@/components/atoms/IconButton';
import { t } from '@/i18n';
import { addDays, today, weekBounds } from '@/lib/dates';
import { formatDate } from '@/lib/format';

type Props = {
  startDate: string;
  value: string;
  onChange: (iso: string) => void;
  /** Share of the day's plan that is done (0–1), or null when nothing is planned. */
  progress: (iso: string) => number | null;
};

/** Calendar-style day picker for the program week, with week paging and a native picker for far dates. */
const WeekStrip: Component<Props> = (props) => {
  const days = () => {
    const { from } = weekBounds(props.startDate, props.value);
    return Array.from({ length: 7 }, (_, i) => addDays(from, i));
  };

  return (
    <section aria-label={t('common.date')} class="mb-5">
      <div class="mb-1 flex items-center">
        {/* The month label is a native date input in disguise: tapping it opens the OS picker. */}
        <label class="relative mr-auto inline-flex min-h-11 items-center gap-2 rounded-full pr-3 text-sm font-semibold">
          <CalendarDays size={16} class="text-muted" aria-hidden="true" />
          {formatDate(props.value, { month: 'long', year: 'numeric' })}
          <span class="sr-only">{t('common.date')}</span>
          <input
            type="date"
            value={props.value}
            onChange={(e) => e.currentTarget.value && props.onChange(e.currentTarget.value)}
            class="absolute inset-0 cursor-pointer text-base opacity-0"
          />
        </label>
        <IconButton label={t('common.prevWeek')} onClick={() => props.onChange(addDays(props.value, -7))}>
          <ChevronLeft size={20} />
        </IconButton>
        <IconButton label={t('common.nextWeek')} onClick={() => props.onChange(addDays(props.value, 7))}>
          <ChevronRight size={20} />
        </IconButton>
      </div>

      <div class="grid grid-cols-7 rounded-2xl bg-surface px-1 py-2 ring-1 ring-border">
        <For each={days()}>
          {(iso) => {
            const selected = () => iso === props.value;
            const p = () => props.progress(iso);
            const done = () => p() === 1;
            // Progress is a ring around the date: full lime ring when everything planned is done, faint when partly done.
            const ring = () => (done() ? 'ring-2 ring-chart-actual' : p() ? 'ring-2 ring-chart-actual/35' : '');
            return (
              <button
                type="button"
                aria-pressed={selected()}
                aria-label={`${formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' })}${done() ? ` · ${t('common.done')}` : ''}`}
                onClick={() => props.onChange(iso)}
                class="group flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-xl transition-transform duration-150 ease-out active:scale-[0.94]"
              >
                <span class={`text-[11px] font-semibold uppercase ${selected() ? 'text-foreground' : 'text-muted'}`}>{formatDate(iso, { weekday: 'short' })}</span>
                <span
                  class={`tabular relative grid size-9 place-items-center rounded-full text-base leading-none font-bold ring-offset-2 ring-offset-surface transition-colors duration-150 ${ring()} ${
                    selected() ? 'bg-foreground text-background' : iso === today() ? 'text-primary' : 'group-hover:bg-surface-muted'
                  }`}
                >
                  {formatDate(iso, { day: 'numeric' })}
                  {done() && (
                    <span aria-hidden="true" class="absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-full bg-chart-actual text-background ring-2 ring-surface">
                      <Check size={10} stroke-width={3.5} />
                    </span>
                  )}
                </span>
              </button>
            );
          }}
        </For>
      </div>
    </section>
  );
};

export default WeekStrip;
