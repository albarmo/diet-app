import { Show, type Component } from 'solid-js';

import { t } from '@/i18n';
import { today } from '@/lib/dates';
import { formatDate } from '@/lib/format';
import PageHeader from './PageHeader';

type Props = { title: string; value: string; onChange: (iso: string) => void; eyebrow?: string };

/** Header for pages that follow the selected date: the date above the title, and a way back to today. */
const DateHeader: Component<Props> = (props) => (
  <PageHeader
    title={props.title}
    eyebrow={props.eyebrow ?? formatDate(props.value, { weekday: 'long', day: 'numeric', month: 'long' })}
    action={
      <Show when={props.value !== today()}>
        <button
          type="button"
          onClick={() => props.onChange(today())}
          class="min-h-11 rounded-full bg-surface px-4 text-sm font-semibold ring-1 ring-border transition-[scale] duration-150 ease-out active:scale-[0.96]"
        >
          {t('common.today')}
        </button>
      </Show>
    }
  />
);

export default DateHeader;
