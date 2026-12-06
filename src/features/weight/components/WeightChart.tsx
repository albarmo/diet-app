import { createMemo, createSignal, For, onCleanup, onMount, Show, type Component } from 'solid-js';

import { t } from '@/i18n';
import { targetSeries } from '@/lib/calc';
import { addDays, daysBetween, parseISODate, toISODate, today } from '@/lib/dates';
import { formatDate, num } from '@/lib/format';
import type { Settings, WeightEntry } from '@/services/schema';

type Range = '4' | '12' | 'all';
const RANGES: Range[] = ['4', '12', 'all'];
const H = 260;
const PAD = { l: 44, r: 16, t: 24, b: 28 };
// A gap longer than this between weigh-ins breaks the actual line instead of implying measurements.
const MAX_GAP_DAYS = 14;

const minDate = (...d: (string | undefined)[]) => d.filter(Boolean).sort()[0]!;
const maxDate = (...d: (string | undefined)[]) => d.filter(Boolean).sort().at(-1)!;
const niceStep = (span: number) => [0.5, 1, 2, 5, 10, 20].find((s) => span / s <= 5) ?? 50;

const WeightChart: Component<{ settings: Settings; weights: WeightEntry[] }> = (props) => {
  const [range, setRange] = createSignal<Range>('12');
  const [width, setWidth] = createSignal(600);
  const [selected, setSelected] = createSignal<string | null>(null);
  let box!: HTMLDivElement;

  onMount(() => {
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)));
    ro.observe(box);
    onCleanup(() => ro.disconnect());
  });

  const targets = createMemo(() => targetSeries(props.settings));

  const domain = createMemo(() => {
    const first = props.weights[0]?.date;
    const last = props.weights.at(-1)?.date;
    if (range() === 'all') return { from: minDate(props.settings.startDate, first), to: maxDate(targets().at(-1)!.date, last) };
    const weeks = Number(range());
    // Window ends a week past today/latest, but never opens on empty weeks before the program.
    const from = maxDate(addDays(maxDate(today(), last), -7 * weeks), addDays(minDate(props.settings.startDate, first), -7));
    return { from, to: addDays(from, 7 * (weeks + 1)) };
  });

  const inRange = (d: string) => d >= domain().from && d <= domain().to;
  const visibleWeights = createMemo(() => props.weights.filter((w) => inRange(w.date)));
  // Keep one target point past each edge so the dashed line reaches the border (clipped).
  const visibleTargets = createMemo(() =>
    targets().filter((p, i, all) => inRange(p.date) || inRange(all[i + 1]?.date ?? '') || inRange(all[i - 1]?.date ?? '')),
  );

  const yDomain = createMemo(() => {
    const values = [...visibleWeights().map((w) => w.kg), ...visibleTargets().map((p) => p.kg)];
    const lo = Math.floor(Math.min(...values) - 1);
    const hi = Math.ceil(Math.max(...values) + 1);
    return { lo, hi, step: niceStep(hi - lo) };
  });

  const span = () => Math.max(1, daysBetween(domain().from, domain().to));
  const x = (d: string) => PAD.l + (daysBetween(domain().from, d) / span()) * (width() - PAD.l - PAD.r);
  const y = (kg: number) => PAD.t + ((yDomain().hi - kg) / (yDomain().hi - yDomain().lo)) * (H - PAD.t - PAD.b);

  const yTicks = createMemo(() => {
    const { lo, hi, step } = yDomain();
    const ticks: number[] = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
    return ticks;
  });

  const xTicks = createMemo(() => {
    const { from, to } = domain();
    const ticks: string[] = [];
    if (span() <= 42) {
      for (let d = from; d <= to; d = addDays(d, 7)) ticks.push(d);
    } else {
      const start = parseISODate(from);
      for (let m = new Date(start.getFullYear(), start.getMonth() + 1, 1); toISODate(m) <= to; m.setMonth(m.getMonth() + (span() > 200 ? 2 : 1))) {
        ticks.push(toISODate(m));
      }
    }
    return ticks;
  });

  const segments = createMemo(() => {
    const out: WeightEntry[][] = [];
    for (const w of visibleWeights()) {
      const seg = out.at(-1);
      if (seg && daysBetween(seg.at(-1)!.date, w.date) <= MAX_GAP_DAYS) seg.push(w);
      else out.push([w]);
    }
    return out;
  });

  const bands = createMemo(() =>
    props.settings.phases.map((p, i) => ({
      n: i + 1,
      from: addDays(props.settings.startDate, (i === 0 ? 0 : props.settings.phases[i - 1].endWeek) * 7),
      to: addDays(props.settings.startDate, p.endWeek * 7),
    })),
  );

  const points = (list: { date: string; kg: number }[]) => list.map((p) => `${x(p.date)},${y(p.kg)}`).join(' ');
  const shortDate = (d: string) => formatDate(d, span() > 42 ? { month: 'short' } : { day: 'numeric', month: 'short' });
  const pick = (id: string) => setSelected(selected() === id ? null : id);
  const selectedEntry = () => visibleWeights().find((w) => w.id === selected());

  const summary = () => {
    const last = visibleWeights().at(-1);
    return last
      ? t('weight.chartSummary', { count: visibleWeights().length, kg: num(last.kg, 1), date: formatDate(last.date) })
      : t('weight.chartEmpty');
  };

  return (
    <div>
      <div role="group" aria-label={t('weight.range')} class="mb-3 inline-flex rounded-md bg-surface-muted p-1">
        <For each={RANGES}>
          {(r) => (
            <button
              type="button"
              aria-pressed={range() === r}
              onClick={() => setRange(r)}
              class={`min-h-11 rounded-sm px-3 text-sm font-semibold transition active:scale-[0.97] ${range() === r ? 'bg-surface text-foreground shadow-sm' : 'text-muted'}`}
            >
              {r === 'all' ? t('weight.rangeAll') : t(r === '4' ? 'weight.range4' : 'weight.range12')}
            </button>
          )}
        </For>
      </div>

      <div ref={box} class="w-full">
        <svg width={width()} height={H} class="block overflow-visible text-[11px]" role="img" aria-label={summary()}>
          <defs>
            <clipPath id="plot">
              <rect x={PAD.l} y={0} width={width() - PAD.l - PAD.r} height={H - PAD.b} />
            </clipPath>
          </defs>

          <g clip-path="url(#plot)" aria-hidden="true">
            <For each={bands()}>
              {(b) => (
                <g>
                  <rect x={x(b.from)} y={PAD.t - 16} width={Math.max(0, x(b.to) - x(b.from))} height={H - PAD.b - PAD.t + 16} class={b.n % 2 ? 'fill-surface-muted/60' : 'fill-transparent'} />
                  <text x={Math.max(x(b.from), PAD.l) + 6} y={PAD.t - 4} class="fill-muted font-bold">{t('common.phase', { n: b.n })}</text>
                </g>
              )}
            </For>
          </g>

          <g aria-hidden="true">
            <For each={yTicks()}>
              {(v) => (
                <g>
                  <line x1={PAD.l} x2={width() - PAD.r} y1={y(v)} y2={y(v)} class="stroke-border" />
                  <text x={PAD.l - 8} y={y(v)} dy="0.32em" text-anchor="end" class="tabular fill-muted">{num(v, v % 1 ? 1 : 0)}</text>
                </g>
              )}
            </For>
            <For each={xTicks()}>
              {(d) => <text x={x(d)} y={H - 8} text-anchor="middle" class="fill-muted">{shortDate(d)}</text>}
            </For>
            <text x={4} y={PAD.t - 4} class="fill-muted font-bold">{t('common.kg')}</text>
          </g>

          <g clip-path="url(#plot)">
            <polyline points={points(visibleTargets())} fill="none" stroke-width="2" stroke-dasharray="6 5" class="stroke-chart-target" aria-hidden="true" />
            <For each={segments()}>
              {(seg) => <polyline points={points(seg)} fill="none" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" class="stroke-chart-actual" aria-hidden="true" />}
            </For>
          </g>

          <For each={visibleWeights()}>
            {(w) => (
              // 44px transparent hit area around a 10px dot; the ring circle is the keyboard focus indicator.
              <g
                tabindex="0"
                role="button"
                aria-label={t('weight.pointLabel', { date: formatDate(w.date), kg: num(w.kg, 1) })}
                aria-pressed={selected() === w.id}
                class="group cursor-pointer outline-none"
                onClick={() => pick(w.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(w.id))}
              >
                <circle cx={x(w.date)} cy={y(w.kg)} r="22" fill="transparent" />
                <circle cx={x(w.date)} cy={y(w.kg)} r="11" fill="none" stroke-width="2" class="stroke-focus opacity-0 group-focus-visible:opacity-100" />
                <circle
                  cx={x(w.date)}
                  cy={y(w.kg)}
                  r={selected() === w.id ? 7 : 5}
                  class="fill-surface stroke-chart-actual transition-[r] duration-150 ease-out"
                  stroke-width="2.5"
                />
              </g>
            )}
          </For>

          <Show when={selectedEntry()} keyed>
            {(w) => {
              const label = `${formatDate(w.date, { day: 'numeric', month: 'short' })} · ${num(w.kg, 1)} kg`;
              const bw = label.length * 6.6 + 16;
              // Accessors so the label follows its point when range or width changes.
              const bx = () => Math.min(Math.max(x(w.date) - bw / 2, PAD.l), width() - PAD.r - bw);
              return (
                <g aria-hidden="true" class="pointer-events-none">
                  <rect x={bx()} y={y(w.kg) - 38} width={bw} height={24} rx={6} class="fill-navy dark:fill-cloud" />
                  <text x={bx() + bw / 2} y={y(w.kg) - 26} dy="0.32em" text-anchor="middle" class="tabular fill-white font-semibold dark:fill-navy">{label}</text>
                </g>
              );
            }}
          </Show>
        </svg>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted" aria-hidden="true">
        <span class="inline-flex items-center gap-2"><span class="h-0.5 w-6 bg-chart-actual" />{t('weight.actual')}</span>
        <span class="inline-flex items-center gap-2"><span class="w-6 border-t-2 border-dashed border-chart-target" />{t('weight.target')}</span>
      </div>
      <p class="mt-2 text-sm text-muted">{summary()}</p>
    </div>
  );
};

export default WeightChart;
