import { createEffect, createMemo, createSignal, For, onMount, Show, type Component } from 'solid-js';

import Badge from '@/components/atoms/Badge';
import { t, tk } from '@/i18n';
import { goalKg, phaseStartWeek } from '@/lib/calc';
import { addDays } from '@/lib/dates';
import { formatDate, num } from '@/lib/format';
import { scrollProgress } from '@/lib/motion';
import type { Settings } from '@/services/schema';

const W = 600;
const H = 360;
const PAD = 48;

/** Sticky scroll scene: the planned path 100 → … → 75 kg draws itself as the section is scrolled. */
const PhaseJourney: Component<{ settings: Settings }> = (props) => {
  let track!: HTMLDivElement;
  const [progress, setProgress] = createSignal(0);
  const [path, setPath] = createSignal<SVGPathElement>();
  onMount(() => scrollProgress(track, setProgress));

  const stops = createMemo(() => [
    { kg: props.settings.startKg, date: props.settings.startDate },
    ...props.settings.phases.map((p) => ({ kg: p.endKg, date: addDays(props.settings.startDate, p.endWeek * 7) })),
  ]);
  const x = (i: number) => PAD + (i * (W - 2 * PAD)) / (stops().length - 1);
  const y = (kg: number) => PAD + ((props.settings.startKg - kg) / Math.max(1, props.settings.startKg - goalKg(props.settings))) * (H - 2 * PAD);
  const d = createMemo(() =>
    stops()
      .map((s, i) => {
        if (i === 0) return `M${x(0)},${y(s.kg)}`;
        const mid = (x(i - 1) + x(i)) / 2;
        return `C${mid},${y(stops()[i - 1].kg)} ${mid},${y(s.kg)} ${x(i)},${y(s.kg)}`;
      })
      .join(' '),
  );
  // Measured in an effect: effects run after `d` is written to the DOM.
  const [length, setLength] = createSignal(0);
  createEffect(() => {
    d();
    setLength(path()?.getTotalLength() ?? 0);
  });
  const marker = createMemo(() =>
    length() ? path()!.getPointAtLength(progress() * length()) : { x: x(0), y: y(props.settings.startKg) },
  );
  const active = () => Math.min(props.settings.phases.length - 1, Math.floor(progress() * props.settings.phases.length));
  const phase = () => props.settings.phases[active()];

  return (
    <section id="program" aria-labelledby="journey-title" class="relative bg-surface-muted/50">
      <div ref={track} class="relative h-[240vh] lg:h-[300vh]">
        <div class="sticky top-0 flex min-h-dvh items-center py-20">
          <div class="mx-auto grid w-full max-w-6xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
            <div class="min-w-0">
              <Badge tone="lime">{t('landing.journeyEyebrow')}</Badge>
              <h2 id="journey-title" class="mt-4 font-display text-[clamp(2rem,6vw,4rem)] leading-none font-extrabold tracking-[-0.03em]">
                {t('landing.journeyTitle')}
              </h2>
              <p class="mt-4 hidden max-w-md text-muted sm:block">{t('landing.journeyBody')}</p>

              <Show when={phase()} keyed>
                {(p) => (
                  <div class="mt-6 rounded-xl border-2 border-pop bg-surface p-5 shadow-pop [animation:fade-in_300ms_ease-out]" aria-live="polite">
                    <div class="flex items-baseline gap-3">
                      <span class="tabular font-display text-5xl font-extrabold text-focus">0{active() + 1}</span>
                      <div>
                        <p class="font-display text-xl font-bold">{active() < 3 ? tk(`landing.phase${active() + 1}Title`) : t('common.phase', { n: active() + 1 })}</p>
                        <p class="text-sm text-muted">
                          {t('landing.phaseWeeks', { from: phaseStartWeek(props.settings, active()) + 1, to: p.endWeek })} ·{' '}
                          {t('landing.phaseEnds', { date: formatDate(addDays(props.settings.startDate, p.endWeek * 7)) })}
                        </p>
                      </div>
                    </div>
                    <p class="tabular mt-3 text-sm font-semibold">
                      → {num(p.endKg)} kg · {num(p.kcal)} {t('landing.perDay')} · {num(props.settings.proteinG)} {t('landing.protein')}
                    </p>
                  </div>
                )}
              </Show>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} class="h-auto max-h-[42vh] w-full overflow-visible lg:max-h-none" role="img" aria-label={t('landing.journeyLabel', { start: num(props.settings.startKg), goal: num(goalKg(props.settings)) })}>
              <path d={d()} fill="none" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" class="stroke-control" />
              <path
                ref={setPath}
                d={d()}
                fill="none"
                stroke-width="10"
                stroke-linecap="round"
                stroke-dasharray={String(length() || 1)}
                stroke-dashoffset={length() ? length() * (1 - progress()) : 1}
                class="stroke-forest dark:stroke-lime"
              />
              <For each={stops()}>
                {(s, i) => {
                  const lit = () => progress() >= i() / (stops().length - 1) - 0.01;
                  return (
                    <g>
                      <circle cx={x(i())} cy={y(s.kg)} r="10" stroke-width="4" class={`transition-colors duration-300 ${lit() ? 'fill-lime stroke-pop' : 'fill-surface stroke-control'}`} />
                      <text x={x(i())} y={y(s.kg) - 24} text-anchor="middle" class="tabular fill-foreground font-display text-[22px] font-extrabold">
                        {num(s.kg)}
                      </text>
                      <text x={x(i())} y={y(s.kg) + 34} text-anchor="middle" class="fill-muted text-[14px] font-semibold">
                        {formatDate(s.date, { month: 'short', year: 'numeric' })}
                      </text>
                    </g>
                  );
                }}
              </For>
              <circle cx={marker().x} cy={marker().y} r="14" class="fill-lime stroke-pop" stroke-width="4" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PhaseJourney;
