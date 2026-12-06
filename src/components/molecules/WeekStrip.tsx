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
  const index = () => days().indexOf(props.value);

  return (
    <section aria-label={t('common.date')} class="mb-5">
      <div class="mb-2 flex items-center gap-1">
        {/* The month label is a native date input in disguise: tapping it opens the OS picker. */}
        <label class="relative mr-auto inline-flex min-h-11 items-center gap-2 rounded-full pr-3 font-semibold">
          <CalendarDays size={18} class="text-muted" aria-hidden="true" />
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

      <div class="relative grid grid-cols-7 rounded-2xl bg-surface p-1 shadow-[0_1px_2px_rgb(15_34_54/0.06)] ring-1 ring-border">
        {/* One pill that travels to the selected day. */}
        <span
          aria-hidden="true"
          class="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/7)] rounded-xl bg-foreground transition-transform duration-[240ms] ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${index() * 100}%)` }}
        />
        <For each={days()}>
          {(iso) => {
            const selected = () => iso === props.value;
            const p = () => props.progress(iso);
            return (
              <button
                type="button"
                aria-pressed={selected()}
                aria-label={formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' })}
                onClick={() => props.onChange(iso)}
                class="relative flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-xl transition-[color,scale] duration-150 ease-out active:scale-[0.94] aria-pressed:text-background"
              >
                <span class={`text-[11px] font-semibold uppercase ${selected() ? '' : 'text-muted'}`}>{formatDate(iso, { weekday: 'short' })}</span>
                <span class={`tabular text-lg leading-none font-bold ${!selected() && iso === today() ? 'text-primary' : ''}`}>{formatDate(iso, { day: 'numeric' })}</span>
                {/* Everything planned done: a check in a ring. Partly done: a faint dot. */}
                <span aria-hidden="true" class="mt-1 grid h-4 place-items-center">
                  {p() === 1 ? (
                    <span class="grid size-4 place-items-center rounded-full ring-[1.5px] ring-chart-actual">
                      <Check size={10} stroke-width={3.5} class="text-chart-actual" />
                    </span>
                  ) : (
                    <span class={`size-1.5 rounded-full ${p() ? 'bg-chart-actual/50' : 'bg-transparent'}`} />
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
