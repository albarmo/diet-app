import { type Component, type JSX } from 'solid-js';
import { A } from '@solidjs/router';
import { Footprints, Scale, Utensils } from 'lucide-solid';

import Ring from '@/components/atoms/Ring';
import { t } from '@/i18n';
import { formatDate, num } from '@/lib/format';

type Count = { done: number; total: number };
type Props = { meals: Count; workouts: Count; weight?: { kg: number; date: string } };

const Tile: Component<{ href: string; label: string; value: string; sub: string; icon: JSX.Element }> = (props) => (
  <A
    href={props.href}
    aria-label={`${props.label}: ${props.sub}`}
    class="flex min-w-0 flex-col gap-2 rounded-2xl bg-surface p-3 ring-1 ring-border transition-[scale] duration-150 ease-out active:scale-[0.97]"
  >
    {props.icon}
    <span class="min-w-0">
      <span class="tabular block font-display text-2xl leading-none">{props.value}</span>
      <span class="mt-1 block truncate text-xs font-medium text-muted">{props.label}</span>
    </span>
  </A>
);

/** Three tappable tiles: meals and sessions done today, and the latest weigh-in. */
const TodaySummary: Component<Props> = (props) => {
  const share = (c: Count) => (c.total ? c.done / c.total : 0);
  const icon = (Icon: typeof Scale) => <Icon size={18} aria-hidden="true" class="text-foreground" />;
  return (
    <div class="mb-5 grid grid-cols-3 gap-2">
      <Tile
        href="/app/food"
        label={t('common.navFood')}
        value={props.meals.total ? `${props.meals.done}/${props.meals.total}` : '—'}
        sub={props.meals.total ? t('common.doneOf', props.meals) : t('common.nothingPlanned')}
        icon={<Ring value={share(props.meals)}>{icon(Utensils)}</Ring>}
      />
      <Tile
        href="/app/workout"
        label={t('common.navWorkout')}
        value={props.workouts.total ? `${props.workouts.done}/${props.workouts.total}` : '—'}
        sub={props.workouts.total ? t('common.doneOf', props.workouts) : t('common.nothingPlanned')}
        icon={<Ring value={share(props.workouts)}>{icon(Footprints)}</Ring>}
      />
      <Tile
        href="/app/weight"
        label={props.weight ? t('today.weightOn', { date: formatDate(props.weight.date, { day: 'numeric', month: 'short' }) }) : t('common.navWeight')}
        value={props.weight ? `${num(props.weight.kg, 1)} kg` : '—'}
        sub={props.weight ? `${num(props.weight.kg, 1)} kg` : t('today.noWeight')}
        icon={<span class="grid size-11 place-items-center rounded-full bg-surface-muted">{icon(Scale)}</span>}
      />
    </div>
  );
};

export default TodaySummary;
