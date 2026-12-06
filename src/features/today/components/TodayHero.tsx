import { createSignal, For, onCleanup, Show, type Component, type JSX } from 'solid-js';
import { A } from '@solidjs/router';

import ProgressBar from '@/components/atoms/ProgressBar';
import RhythmLines from '@/components/atoms/RhythmLines';
import { t, tk } from '@/i18n';
import { dayPlan, dayStatus, goalKg, lastWeek, nutritionTargets } from '@/lib/calc';
import { daysBetween } from '@/lib/dates';
import { formatDate, num } from '@/lib/format';
import type { Settings, WorkoutEntry } from '@/services/schema';

type Props = { settings: Settings; date: string; workouts: WorkoutEntry[]; onViewFirstDay: () => void };

const TIP_COUNT = 6;
const SLIDES = 3;
const AUTOPLAY_MS = 6000;
const kg = (n: number) => num(n, n % 1 ? 1 : 0);
const action = 'mt-auto inline-flex min-h-11 items-center self-start rounded-md px-4 text-sm font-bold transition-transform duration-150 ease-out active:scale-[0.97]';

const Slide: Component<{ n: number; tone: string; eyebrow: string; title: string; body: string; children?: JSX.Element }> = (props) => (
  <div
    role="group"
    aria-roledescription={t('today.heroSlide')}
    aria-label={t('today.heroSlideOf', { n: props.n, total: SLIDES })}
    class={`relative flex min-h-48 w-full shrink-0 snap-center flex-col overflow-hidden rounded-2xl p-5 lg:min-h-60 lg:p-8 ${props.tone}`}
  >
    <RhythmLines class="absolute -right-12 -bottom-14 size-60 opacity-15" />
    <p class="self-start rounded-sm bg-black/20 px-2 py-1 text-[11px] font-bold tracking-[0.14em] uppercase">{props.eyebrow}</p>
    <p class="tabular mt-3 font-display text-[44px] leading-none uppercase lg:text-7xl">{props.title}</p>
    <p class="mt-2 mb-5 max-w-prose font-medium">{props.body}</p>
    {props.children}
  </div>
);

/** Swipeable banner at the top of Today: program progress, today's focus, a daily tip. */
const TodayHero: Component<Props> = (props) => {
  let track!: HTMLDivElement;
  const [index, setIndex] = createSignal(0);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = () => (track.children[1] as HTMLElement).offsetLeft - (track.children[0] as HTMLElement).offsetLeft;
  const go = (i: number) => track.scrollTo({ left: i * step(), behavior: reduce ? 'instant' : 'smooth' });

  // Advances on its own until the user touches, hovers or focuses it; never with reduced motion.
  let stopped = reduce;
  const stop = () => (stopped = true);
  const timer = setInterval(() => !stopped && !document.hidden && go((index() + 1) % SLIDES), AUTOPLAY_MS);
  onCleanup(() => clearInterval(timer));

  const status = () => dayStatus(props.settings, props.date);
  const targets = () => nutritionTargets(props.settings, props.date);
  const sessions = () =>
    dayPlan(props.settings, props.date, props.workouts)
      .map((p) => `${tk(`common.kinds.${p.kind}`)} ${p.minutes} ${t('common.min')}`)
      .join(', ') || t('today.heroRest');
  const tip = () => {
    const n = daysBetween(props.settings.startDate, props.date) % TIP_COUNT;
    return `today.tips.t${(n + TIP_COUNT) % TIP_COUNT}`;
  };

  const journey = () => {
    const s = status();
    const goal = kg(goalKg(props.settings));
    if (s.status === 'active')
      return {
        eyebrow: `${t('today.heroWeekOf', { n: s.week, total: lastWeek(props.settings) })} · ${t('common.phase', { n: s.phaseIndex + 1 })}`,
        title: `${kg(s.targetKg)} kg`,
        body: t('today.heroWeekBody', { goal }),
      };
    if (s.status === 'before')
      return { eyebrow: t('common.beforeStart'), title: `${kg(props.settings.startKg)} → ${goal} kg`, body: t('today.beforeBody', { date: formatDate(props.settings.startDate) }) };
    return { eyebrow: t('common.maintenance'), title: `${goal} kg`, body: t('today.maintenanceBody') };
  };

  const focus = () => {
    const tg = targets();
    if (tg) return { title: `${num(tg.kcal)} ${t('common.kcal')}`, body: `${num(tg.proteinG)} ${t('common.g')} protein · ${sessions()}` };
    if (status().status === 'before')
      return { title: `${num(props.settings.phases[0].kcal)} ${t('common.kcal')}`, body: t('today.heroFirstPhase', { date: formatDate(props.settings.startDate) }) };
    return { title: '—', body: t('common.noTarget') };
  };

  return (
    <section
      aria-roledescription={t('today.heroCarousel')}
      aria-label={t('today.heroLabel')}
      class="mb-3"
      onPointerDown={stop}
      onFocusIn={stop}
      onMouseEnter={stop}
    >
      <div
        ref={track}
        onScroll={() => setIndex(Math.round(track.scrollLeft / step()))}
        class="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <Slide n={1} tone="bg-ink text-white" {...journey()}>
          <Show when={status().status === 'active' && status()} keyed>
            {(s) =>
              s.status === 'active' && (
                <div class="mb-5 max-w-sm">
                  <ProgressBar
                    percent={(s.week / lastWeek(props.settings)) * 100}
                    fill="bg-white"
                    track="bg-white/20"
                    label={t('today.heroWeekOf', { n: s.week, total: lastWeek(props.settings) })}
                  />
                </div>
              )
            }
          </Show>
          <Show
            when={status().status === 'before'}
            fallback={<A href="/app/weight?add=1" class={`${action} bg-white text-ink`}>{t('today.heroLogWeight')}</A>}
          >
            <button type="button" class={`${action} bg-white text-ink`} onClick={() => props.onViewFirstDay()}>
              {t('today.viewFirstDay')}
            </button>
          </Show>
        </Slide>

        <Slide n={2} tone="bg-surface-muted text-foreground" eyebrow={t('today.heroFocus')} {...focus()} />

        <Slide n={3} tone="bg-primary text-on-primary" eyebrow={t('today.heroTip')} title={tk(`${tip()}.title`)} body={tk(`${tip()}.body`)} />
      </div>

      <div class="mt-1 flex justify-center">
        <For each={Array.from({ length: SLIDES }, (_, i) => i)}>
          {(i) => (
            <button
              type="button"
              aria-label={t('today.heroSlideOf', { n: i + 1, total: SLIDES })}
              aria-current={index() === i ? 'true' : undefined}
              onClick={() => go(i)}
              class="group grid min-h-11 min-w-7 place-items-center"
            >
              <span class="h-2 w-2 rounded-full bg-foreground/25 transition-[width,background-color] duration-200 ease-out group-aria-current:w-5 group-aria-current:bg-primary motion-reduce:transition-none" />
            </button>
          )}
        </For>
      </div>
    </section>
  );
};

export default TodayHero;
