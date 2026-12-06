import { createMemo, For, Show, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { Footprints, Scale, Utensils } from 'lucide-solid';

import Badge from '@/components/atoms/Badge';
import { buttonClass } from '@/components/atoms/Button';
import Card from '@/components/atoms/Card';
import ProgressBar from '@/components/atoms/ProgressBar';
import DateSelector from '@/components/molecules/DateSelector';
import EmptyState from '@/components/molecules/EmptyState';
import MetricCard from '@/components/molecules/MetricCard';
import PageHeader from '@/components/molecules/PageHeader';
import { t, tk } from '@/i18n';
import { dayStatus, goalKg, latestOnOrBefore, nutritionTargets, onDate, percent, totals, weekPlan } from '@/lib/calc';
import { formatDate, num } from '@/lib/format';
import { useEntries, useSettings } from '@/services/queries';
import { activeDate, setActiveDate } from '@/store/activeDate';
import EnergyHero from './EnergyHero';

const TodayView: Component = () => {
  const settings = useSettings();
  const weights = useEntries('weights');
  const foods = useEntries('foods');
  const workouts = useEntries('workouts');

  const status = createMemo(() => (settings.data ? dayStatus(settings.data, activeDate()) : null));
  const targets = createMemo(() => (settings.data ? nutritionTargets(settings.data, activeDate()) : null));
  const dayFoods = createMemo(() => onDate(foods.data ?? [], activeDate()));
  const sum = createMemo(() => totals(dayFoods()));
  const lastWeight = createMemo(() => latestOnOrBefore(weights.data ?? [], activeDate()));
  const dayWorkouts = createMemo(() => onDate(workouts.data ?? [], activeDate()));
  const plan = createMemo(() => (settings.data ? weekPlan(settings.data, activeDate(), workouts.data ?? []) : []));

  const badge = () => {
    const s = status();
    if (!s) return '';
    if (s.status === 'before') return t('common.beforeStart');
    if (s.status === 'maintenance') return t('common.maintenance');
    return `${t('common.week', { n: s.week })} · ${t('common.phase', { n: s.phaseIndex + 1 })}`;
  };

  const quick = [
    { href: '/app/food?add=1', label: () => t('today.addFood'), Icon: Utensils },
    { href: '/app/weight?add=1', label: () => t('today.addWeight'), Icon: Scale },
    { href: '/app/workout?add=1', label: () => t('today.addWorkout'), Icon: Footprints },
  ];

  return (
    <>
      <PageHeader
        title={t('today.title')}
        eyebrow={<Badge tone="accent">{badge()}</Badge>}
        action={<DateSelector value={activeDate()} onChange={setActiveDate} />}
      >
        <p class="mt-1 text-muted">{t('today.greeting')}</p>
      </PageHeader>

      <Show when={status()?.status === 'before' && settings.data}>
        <p class="mb-4 rounded-md bg-surface-muted px-4 py-3 text-sm lg:border lg:border-border lg:bg-surface">{t('today.beforeBody', { date: formatDate(settings.data!.startDate) })}</p>
      </Show>
      <Show when={status()?.status === 'maintenance'}>
        <p class="mb-4 rounded-md bg-surface-muted px-4 py-3 text-sm lg:border lg:border-border lg:bg-surface">{t('today.maintenanceBody')}</p>
      </Show>

      <div class="grid gap-4 lg:grid-cols-2">
        <EnergyHero kcal={sum().kcal} target={targets()?.kcal} hasFood={dayFoods().length > 0} />

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <MetricCard
            label={t('today.protein')}
            value={num(sum().proteinG, sum().proteinG % 1 ? 1 : 0)}
            unit={targets() ? `/ ${num(targets()!.proteinG)} ${t('common.g')}` : t('common.g')}
            sub={targets() ? undefined : t('common.noTarget')}
          >
            <div class="mt-3">
              <ProgressBar
                percent={percent(sum().proteinG, targets()?.proteinG)}
                fill="bg-chart-protein"
                label={targets() ? `${num(sum().proteinG)} / ${num(targets()!.proteinG)} ${t('common.g')}` : t('common.noTarget')}
              />
            </div>
          </MetricCard>

          <MetricCard
            label={t('today.lastWeight')}
            value={lastWeight() ? num(lastWeight()!.kg, 1) : '—'}
            unit={lastWeight() ? 'kg' : undefined}
            sub={lastWeight() ? t('today.measuredOn', { date: formatDate(lastWeight()!.date, { day: 'numeric', month: 'short' }) }) : t('today.noWeight')}
          >
            <Show when={status()?.status === 'active' && status()} keyed>
              {(s) => s.status === 'active' && <p class="mt-2 text-sm">{t('today.weekTarget', { kg: num(s.targetKg, 1) })}</p>}
            </Show>
            <Show when={lastWeight() && settings.data && lastWeight()!.kg > goalKg(settings.data)}>
              <p class="mt-1 text-sm text-muted">{t('today.toGoal', { kg: num(lastWeight()!.kg - goalKg(settings.data!), 1) })}</p>
            </Show>
          </MetricCard>
        </div>

        <Card>
          <h2 class="font-display text-2xl leading-none">{t('today.quick')}</h2>
          <div class="mt-4 grid grid-cols-3 gap-2">
            <For each={quick}>
              {(q) => (
                <A href={q.href} class={buttonClass('secondary', 'min-h-16 flex-col gap-1 rounded-lg px-1 text-[13px]')}>
                  <q.Icon size={22} aria-hidden="true" />
                  <span class="whitespace-nowrap">{q.label()}</span>
                </A>
              )}
            </For>
          </div>
        </Card>

        <Card>
          <h2 class="font-display text-2xl leading-none">{t('today.movement')}</h2>
          <Show when={dayWorkouts().length} fallback={<div class="mt-3"><EmptyState text={t('today.noWorkout')} /></div>}>
            <ul class="mt-3 flex flex-col gap-2">
              <For each={dayWorkouts()}>
                {(w) => (
                  <li class="flex items-center justify-between gap-2 text-sm">
                    <span class="font-medium">{tk(`common.kinds.${w.kind}`)}</span>
                    <span class="tabular text-muted">{w.minutes} {t('common.min')}</span>
                  </li>
                )}
              </For>
            </ul>
          </Show>
          <Show when={plan().length}>
            <p class="mt-5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{t('today.planWeek')}</p>
            <ul class="mt-2 flex flex-col gap-1.5">
              <For each={plan()}>
                {(p) => (
                  <li class="flex items-center justify-between gap-2 text-sm">
                    <span>{tk(`common.kinds.${p.kind}`)}</span>
                    <span class="tabular font-semibold">{p.doneThisWeek}/{p.perWeek}</span>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </Card>
      </div>
    </>
  );
};

export default TodayView;
