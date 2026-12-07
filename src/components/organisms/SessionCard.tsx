import { Show, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { Check, ChevronRight, Circle, CircleCheck } from 'lucide-solid';

import Photo from '@/components/atoms/Photo';
import { t, tk } from '@/i18n';
import type { PlanProgress } from '@/lib/calc';
import { strengthRoutine } from '@/lib/exercises';
import { formatDate, num } from '@/lib/format';
import { heroLoop, heroPhoto } from '@/lib/media';
import type { WorkoutEntry } from '@/services/schema';

type Props = {
  item: PlanProgress;
  date: string;
  phaseIndex: number;
  /** A GPS recording of this session on this date, if any. */
  recorded?: WorkoutEntry;
  busy: boolean;
  onToggle: () => void;
  /** Half-width grid card: smaller text, and the tick button moves to the top corner in place of the chips. */
  compact?: boolean;
  class?: string;
};

/**
 * A planned session as a photo card. The whole card opens the session (guided strength workout, GPS
 * recorder, or the recorded route); the round button ticks it off by hand.
 */
const SessionCard: Component<Props> = (props) => {
  const kind = () => props.item.kind;
  const name = () => tk(`common.kinds.${kind()}`);
  const gps = () => kind() === 'walk' || kind() === 'run';
  const href = () =>
    props.recorded
      ? `/app/workout/activity/${props.recorded.id}`
      : kind() === 'strength'
        ? '/app/workout/strength'
        : gps()
          ? `/app/workout/record?kind=${kind()}`
          : undefined;
  const cta = () => (props.recorded ? t('common.viewRoute') : kind() === 'strength' ? t('common.start') : t('common.record'));
  const ctaLabel = () => (props.recorded ? t('common.viewActivity') : gps() ? t('common.recordKind', { kind: name() }) : `${t('common.start')}: ${name()}`);
  const meta = () =>
    props.recorded
      ? `${num(props.recorded.track!.distanceM / 1000, 2)} km · ${props.recorded.minutes} ${t('common.min')}`
      : kind() === 'strength'
        ? t('common.movesNoEquipment', { n: strengthRoutine(props.phaseIndex).length })
        : `${props.item.minutes} ${t('common.min')}`;

  return (
    <article class={`relative isolate flex max-h-[440px] flex-col overflow-hidden rounded-3xl text-white ${props.compact ? 'aspect-3/4 w-full' : 'aspect-[4/5]'} ${props.class ?? ''}`}>
      <Photo src={heroPhoto(kind())} loop={heroLoop(kind())} class="absolute inset-0 -z-10 [&>img]:object-top" />
      <div class="scrim absolute inset-0 -z-10" />

      <Show when={!props.compact}>
        <div class="flex items-start justify-between gap-2 p-4">
          <span class="rounded-md bg-black/35 px-3 py-1 text-sm font-semibold backdrop-blur-sm">{formatDate(props.date, { weekday: 'long' })}</span>
          <Show when={props.item.doneOnDate}>
            <span class="inline-flex items-center gap-1 rounded-md bg-white px-3 py-1 text-sm font-semibold text-ink">
              <Check size={16} class="text-lime-deep" aria-hidden="true" />
              {t('common.done')}
            </span>
          </Show>
        </div>
      </Show>

      <div class={`mt-auto flex items-end gap-3 ${props.compact ? 'p-3' : 'p-4'}`}>
        <div class="min-w-0 flex-1">
          <h3 class={`font-display ${props.compact ? 'text-2xl leading-none' : 'text-[40px] leading-[0.9]'}`}>{name()}</h3>
          <p class={`tabular text-white/80 ${props.compact ? 'mt-1 text-xs' : 'mt-1.5 text-sm'}`}>{meta()}</p>
          <Show when={href()}>
            {/* Stretched link: its ::after covers the card, so the whole card is one tap target. */}
            <A
              href={href()!}
              aria-label={ctaLabel()}
              class="mt-3 inline-flex min-h-10 items-center gap-1 rounded-full bg-lime px-4 text-sm font-bold text-ink transition-transform duration-150 ease-out after:absolute after:inset-0 after:content-[''] active:scale-[0.97]"
            >
              {cta()}
              <ChevronRight size={16} aria-hidden="true" />
            </A>
          </Show>
        </div>
        <Show when={!props.recorded}>
          <button
            type="button"
            aria-pressed={props.item.doneOnDate}
            aria-label={t('common.markDone', { kind: name() })}
            title={t('common.markDone', { kind: name() })}
            disabled={props.busy}
            onClick={() => props.onToggle()}
            class={`z-10 grid shrink-0 place-items-center rounded-full bg-black/35 ring-1 ring-white/25 backdrop-blur transition-transform duration-150 ease-out active:scale-90 disabled:cursor-wait ${props.compact ? 'absolute top-2 right-2 size-11' : 'relative size-12'}`}
          >
            <Show when={props.item.doneOnDate} fallback={<Circle size={26} aria-hidden="true" />}>
              <CircleCheck size={26} class="text-chart-actual" aria-hidden="true" />
            </Show>
          </button>
        </Show>
      </div>
    </article>
  );
};

export default SessionCard;
