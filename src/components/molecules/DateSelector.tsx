import { Show, type Component } from 'solid-js';
import { ChevronLeft, ChevronRight } from 'lucide-solid';

import IconButton from '@/components/atoms/IconButton';
import { t } from '@/i18n';
import { addDays, today } from '@/lib/dates';

const DateSelector: Component<{ value: string; onChange: (iso: string) => void }> = (props) => (
  <div class="flex flex-wrap items-center gap-1">
    <IconButton label={t('common.prevDay')} onClick={() => props.onChange(addDays(props.value, -1))}>
      <ChevronLeft size={20} />
    </IconButton>
    <label class="sr-only" for="active-date">{t('common.date')}</label>
    <input
      id="active-date"
      type="date"
      value={props.value}
      onChange={(e) => e.currentTarget.value && props.onChange(e.currentTarget.value)}
      class="tabular min-h-11 rounded-full border border-control bg-surface px-4 text-base font-semibold"
    />
    <IconButton label={t('common.nextDay')} onClick={() => props.onChange(addDays(props.value, 1))}>
      <ChevronRight size={20} />
    </IconButton>
    <Show when={props.value !== today()}>
      <button type="button" class="min-h-11 rounded-full px-3 text-sm font-semibold underline underline-offset-4" onClick={() => props.onChange(today())}>
        {t('common.today')}
      </button>
    </Show>
  </div>
);

export default DateSelector;
