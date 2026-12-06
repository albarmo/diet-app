import { Show, type Component } from 'solid-js';

import ProgressBar from '@/components/atoms/ProgressBar';
import RhythmLines from '@/components/atoms/RhythmLines';
import { t } from '@/i18n';
import { percent } from '@/lib/calc';
import { num } from '@/lib/format';

// Hero card on deep sky (small white text passes AA there). The bar shows what was logged, not a quota to fill.
const EnergyHero: Component<{ kcal: number; target?: number; hasFood: boolean }> = (props) => (
  <section class="relative min-w-0 overflow-hidden rounded-xl bg-sky-deep p-6 text-white lg:p-8">
    <RhythmLines class="absolute -top-10 -right-12 size-56 text-white/15" />
    <p class="inline-block rounded-sm bg-primary px-2 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-on-primary">{t('today.energy')}</p>
    <p class="tabular mt-4 font-display text-[64px] leading-none lg:text-[88px]">
      {num(props.kcal)}
      <span class="ml-2 font-sans text-xl font-bold normal-case text-white">{t('common.kcal')}</span>
    </p>
    <p class="mt-2 font-medium text-white">{props.target ? t('today.ofTarget', { target: num(props.target) }) : t('common.noTarget')}</p>
    <div class="mt-5">
      <ProgressBar
        percent={percent(props.kcal, props.target)}
        fill="bg-white"
        track="bg-white/25"
        label={props.target ? `${num(props.kcal)} / ${num(props.target)} ${t('common.kcal')}` : t('common.noTarget')}
      />
    </div>
    <p class="mt-4 text-sm font-medium text-white">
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
