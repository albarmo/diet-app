import { For, type Component } from 'solid-js';

import Badge from '@/components/atoms/Badge';
import { t } from '@/i18n';
import { dayStatus } from '@/lib/calc';
import { addDays } from '@/lib/dates';
import { formatDate, num } from '@/lib/format';
import type { Settings } from '@/services/schema';

// Journey Dots: plan milestones by date. Shows where the plan is, not success or failure.
const PhaseTimeline: Component<{ settings: Settings; date: string }> = (props) => {
  const current = () => {
    const day = dayStatus(props.settings, props.date);
    return day.status === 'active' ? day.phaseIndex : -1;
  };
  const stops = () => [
    { kg: props.settings.startKg, date: props.settings.startDate },
    ...props.settings.phases.map((p) => ({ kg: p.endKg, date: addDays(props.settings.startDate, p.endWeek * 7) })),
  ];

  return (
    <ol class="grid" style={{ 'grid-template-columns': `repeat(${stops().length}, minmax(0, 1fr))` }}>
      <For each={stops()}>
        {(stop, i) => {
          // Segment i-1 → i belongs to phase i-1.
          const active = () => i() > 0 && current() === i() - 1;
          return (
            <li class="relative flex flex-col items-center text-center">
              <div class="relative flex h-6 w-full items-center justify-center">
                {i() > 0 && <span class={`absolute top-1/2 right-1/2 left-[-50%] h-1 -translate-y-1/2 rounded-full ${active() ? 'bg-lime' : 'bg-border'}`} />}
                <span class={`relative size-4 rounded-full border-[3px] ${active() ? 'border-lime bg-surface ring-4 ring-lime/25' : current() >= i() ? 'border-lime bg-lime' : 'border-control bg-surface'}`} />
              </div>
              <p class="tabular mt-2 font-display text-2xl leading-none whitespace-nowrap">{num(stop.kg, stop.kg % 1 ? 1 : 0)}<span class="block font-sans text-[11px] font-semibold normal-case text-muted">kg</span></p>
              <p class="text-xs text-muted">{formatDate(stop.date, { day: 'numeric', month: 'short' })}</p>
              {active() && <Badge tone="accent" class="mt-1">{t('weight.phaseNow')}</Badge>}
            </li>
          );
        }}
      </For>
    </ol>
  );
};

export default PhaseTimeline;
