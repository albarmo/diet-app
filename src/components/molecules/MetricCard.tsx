import { Show, type Component, type JSX } from 'solid-js';

import Card from '@/components/atoms/Card';

type Props = { label: string; value: JSX.Element; unit?: string; sub?: JSX.Element; children?: JSX.Element; class?: string };

const MetricCard: Component<Props> = (props) => (
  <Card class={props.class}>
    <p class="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{props.label}</p>
    <p class="tabular mt-2 font-display text-4xl leading-none">
      {props.value}
      <Show when={props.unit}>
        <span class="ml-1 font-sans text-base font-semibold normal-case text-muted">{props.unit}</span>
      </Show>
    </p>
    <Show when={props.sub}>
      <p class="mt-1 text-sm text-muted">{props.sub}</p>
    </Show>
    {props.children}
  </Card>
);

export default MetricCard;
