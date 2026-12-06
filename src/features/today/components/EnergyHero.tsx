import { Show, type Component } from 'solid-js';

import ProgressBar from '@/components/atoms/ProgressBar';
import RhythmLines from '@/components/atoms/RhythmLines';
import { t } from '@/i18n';
import { percent } from '@/lib/calc';
import { num } from '@/lib/format';

// Hero card: Forest Green with lime accent (brand doc §9.2). The bar shows what was logged, not a quota to fill.
const EnergyHero: Component<{ kcal: number; target?: number; hasFood: boolean }> = (props) => (
  <section class="relative min-w-0 overflow-hidden rounded-xl bg-forest p-6 text-ivory lg:p-8">
    <RhythmLines class="absolute -top-10 -right-12 size-56 text-lime/25" />
    <p class="text-[11px] font-bold uppercase tracking-[0.12em] text-lime">{t('today.energy')}</p>
    <p class="tabular mt-2 font-display text-[44px] leading-[1.08] font-extrabold lg:text-[56px]">
      {num(props.kcal)}
      <span class="ml-2 text-xl font-bold text-ivory/70">{t('common.kcal')}</span>
    </p>
    <p class="mt-1 text-ivory/80">{props.target ? t('today.ofTarget', { target: num(props.target) }) : t('common.noTarget')}</p>
    <div class="mt-5">
      <ProgressBar
        percent={percent(props.kcal, props.target)}
        fill="bg-lime"
        track="bg-ivory/15"
        label={props.target ? `${num(props.kcal)} / ${num(props.target)} ${t('common.kcal')}` : t('common.noTarget')}
      />
    </div>
    <p class="mt-4 text-sm text-ivory/90">
      <Show when={props.hasFood} fallback={t('today.noFood')}>
        <Show when={props.target}>
          {props.kcal > props.target!
            ? t('today.over', { n: num(props.kcal - props.target!) })
            : t('today.remaining', { n: num(props.target! - props.kcal) })}
        </Show>
      </Show>
    </p>
  </section>
);

export default EnergyHero;
