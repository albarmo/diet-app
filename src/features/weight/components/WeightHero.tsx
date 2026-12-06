import { type Component } from 'solid-js';

import ProgressBar from '@/components/atoms/ProgressBar';
import RhythmLines from '@/components/atoms/RhythmLines';
import { t } from '@/i18n';
import { dayStatus, goalKg } from '@/lib/calc';
import { today } from '@/lib/dates';
import { formatDate, num } from '@/lib/format';
import type { Settings, WeightEntry } from '@/services/schema';

const kg = (n: number) => num(n, n % 1 ? 1 : 0);
const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(n), 1)}`;

/** Latest weigh-in, progress from start to goal, and this week's plan target. */
const WeightHero: Component<{ settings: Settings; latest?: WeightEntry }> = (props) => {
  const goal = () => goalKg(props.settings);
  const current = () => props.latest?.kg ?? props.settings.startKg;
  const lost = () => props.settings.startKg - current();
  const total = () => props.settings.startKg - goal();
  const weekTarget = () => {
    const d = dayStatus(props.settings, today());
    return d.status === 'active' ? `${kg(d.targetKg)} kg` : '—';
  };

  return (
    <section class="relative mb-5 overflow-hidden rounded-3xl bg-linear-to-br from-navy to-[#173a5c] p-5 text-white ring-1 ring-white/10 lg:p-8">
      <RhythmLines class="absolute -right-12 -bottom-14 size-60 opacity-15" />
      <p class="inline-block rounded-sm bg-black/20 px-2 py-1 text-[11px] font-bold tracking-[0.14em] uppercase">
        {props.latest ? t('weight.latestOn', { date: formatDate(props.latest.date, { day: 'numeric', month: 'short' }) }) : t('weight.startWeight')}
      </p>
      <p class="tabular mt-3 font-display text-[64px] leading-none lg:text-[88px]">
        {num(current(), 1)}
        <span class="ml-1 font-sans text-xl font-bold normal-case text-white/70">kg</span>
      </p>
      <div class="relative mt-4 max-w-md">
        <ProgressBar
          percent={total() > 0 ? (Math.max(0, lost()) / total()) * 100 : null}
          fill="bg-white"
          track="bg-white/20"
          label={t('weight.progressLabel', { lost: num(Math.max(0, lost()), 1), total: kg(total()) })}
        />
        <dl class="mt-3 grid grid-cols-3 gap-2">
          <div>
            <dt class="text-xs text-white/70">{t('weight.sinceStart')}</dt>
            <dd class="tabular font-semibold">{props.latest ? `${signed(-lost())} kg` : '—'}</dd>
          </div>
          <div>
            <dt class="text-xs text-white/70">{t('weight.toGoal', { goal: kg(goal()) })}</dt>
            <dd class="tabular font-semibold">{num(Math.max(0, current() - goal()), 1)} kg</dd>
          </div>
          <div>
            <dt class="text-xs text-white/70">{t('weight.weekTarget')}</dt>
            <dd class="tabular font-semibold">{weekTarget()}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
};

export default WeightHero;
