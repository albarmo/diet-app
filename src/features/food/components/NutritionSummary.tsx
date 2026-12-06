import { Show, type Component } from 'solid-js';

import ProgressBar from '@/components/atoms/ProgressBar';
import { t } from '@/i18n';
import { percent } from '@/lib/calc';
import { num } from '@/lib/format';

type Props = { kcal: number; proteinG: number; kcalTarget?: number; proteinTarget?: number };

const Metric: Component<{ label: string; value: number; target?: number; unit: string; digits?: number; fill: string }> = (props) => (
  <div class="min-w-0">
    <p class="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{props.label}</p>
    <p class="tabular mt-2 font-display text-4xl leading-none">
      {num(props.value, props.digits)}
      <span class="font-sans text-base font-semibold normal-case text-muted">
        {props.target ? ` / ${num(props.target)}` : ''} {props.unit}
      </span>
    </p>
    <div class="mt-2">
      <ProgressBar
        percent={percent(props.value, props.target)}
        fill={props.fill}
        label={props.target ? `${num(props.value, props.digits)} / ${num(props.target)} ${props.unit}` : t('common.noTarget')}
      />
    </div>
    <Show when={!props.target}>
      <p class="mt-1 text-xs text-muted">{t('common.noTarget')}</p>
    </Show>
  </div>
);

const NutritionSummary: Component<Props> = (props) => (
  <div>
    <div class="grid grid-cols-2 gap-5">
      <Metric label={t('food.calories')} value={props.kcal} target={props.kcalTarget} unit={t('common.kcal')} fill="bg-chart-calories" />
      <Metric label={t('food.protein')} value={props.proteinG} target={props.proteinTarget} unit={t('common.g')} digits={props.proteinG % 1 ? 1 : 0} fill="bg-chart-protein" />
    </div>
    <Show when={props.kcalTarget && props.kcal > props.kcalTarget}>
      <p class="mt-4 text-sm">{t('food.over', { n: num(props.kcal - props.kcalTarget!) })}</p>
    </Show>
  </div>
);

export default NutritionSummary;
