import { batch, createEffect, createMemo, createSignal, For, Match, onCleanup, Show, Switch, type Component } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { Pause, Play, SkipForward, X } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import Photo from '@/components/atoms/Photo';
import { askConfirm } from '@/components/organisms/ConfirmDialog';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { today } from '@/lib/dates';
import { SECTIONS, sessionSteps, type Step } from '@/lib/exercises';
import { clock } from '@/lib/geo';
import { exerciseLoop, exercisePhoto, heroLoop, heroPhoto } from '@/lib/media';
import { holdScreen, releaseScreen } from '@/lib/wakeLock';
import { useSaveEntry } from '@/services/queries';
import { usePhaseIndex } from './StrengthDetail';

const name = (key: string) => tk(`common.exercises.${key}`);
const glass = 'bg-black/40 ring-1 ring-white/15 backdrop-blur';

/** Row text for a step: "8× Push up" with "Set 1 of 3" underneath. */
const describe = (s: Step) => {
  if (s.type === 'rest') return { prefix: '', title: t('workout.rest'), sub: clock(s.seconds) };
  const sub = [s.seconds ? t('workout.secondsShort', { n: s.seconds }) : null, s.sets > 1 ? t('workout.setOf', { set: s.set, sets: s.sets }) : null];
  return {
    prefix: `${s.reps ?? 1}×`,
    title: `${name(s.key)}${s.perSide ? ` · ${t('workout.perSide')}` : ''}`,
    sub: sub.filter(Boolean).join(' · '),
  };
};

/**
 * Guided strength session, full screen: the current move's loop behind a big timer or rep count, the next
 * moves listed above. Timed steps advance on their own; rep steps wait for "Done". Clock math uses
 * wall time minus pauses, so a throttled interval never drifts the timer.
 */
const StrengthPlayer: Component = () => {
  const navigate = useNavigate();
  const save = useSaveEntry('workouts');
  const phaseIndex = usePhaseIndex();
  const steps = createMemo(() => sessionSteps(phaseIndex()));

  const startedAt = Date.now();
  const [now, setNow] = createSignal(startedAt);
  const [pausedMs, setPausedMs] = createSignal(0);
  const [pauseFrom, setPauseFrom] = createSignal<number | null>(null);
  const [index, setIndex] = createSignal(0);
  const [stepAt, setStepAt] = createSignal(0); // active ms when the current step began
  const [setsDone, setSetsDone] = createSignal(0);
  const [endMs, setEndMs] = createSignal<number | null>(null);

  const activeMs = () => (endMs() ?? (pauseFrom() ?? now()) - startedAt - pausedMs());
  const step = () => steps()[index()];
  const remainingS = () => {
    const s = step().seconds;
    return s === undefined ? null : Math.max(0, s - (activeMs() - stepAt()) / 1000);
  };
  const percent = () => (endMs() !== null ? 100 : Math.round((index() / steps().length) * 100));

  const ticker = setInterval(() => setNow(Date.now()), 200);
  holdScreen();
  onCleanup(() => {
    clearInterval(ticker);
    releaseScreen();
  });

  const finish = () => {
    setEndMs(activeMs());
    releaseScreen();
  };
  const goTo = (i: number) => (i >= steps().length ? finish() : batch(() => (setIndex(i), setStepAt(activeMs()))));
  const next = () => {
    const s = step();
    if (s.type === 'move' && s.section === 'main') setSetsDone((n) => n + 1);
    goTo(index() + 1);
  };
  const skipSection = () => {
    const i = steps().findIndex((s, j) => j > index() && s.section !== step().section);
    goTo(i === -1 ? steps().length : i);
  };
  const togglePause = () => {
    const from = pauseFrom();
    if (from === null) return setPauseFrom(Date.now());
    batch(() => {
      setPausedMs((p) => p + Date.now() - from);
      setPauseFrom(null);
      setNow(Date.now());
    });
  };

  // Timed steps (and rests) move on by themselves, with a short buzz where the device supports it.
  createEffect(() => {
    if (endMs() === null && pauseFrom() === null && remainingS() === 0) {
      navigator.vibrate?.(150);
      next();
    }
  });

  const quit = async () =>
    (endMs() !== null || (await askConfirm({ message: t('workout.confirmQuit'), confirmLabel: t('workout.quit'), danger: true }))) &&
    navigate('/app/workout/strength', { replace: true });
  const saveSession = () =>
    save.mutateAsync({ date: today(), kind: 'strength', minutes: Math.max(1, Math.round((endMs() ?? 0) / 60_000)) }).then(
      () => {
        showToast(t('common.saved'));
        navigate('/app/workout', { replace: true });
      },
      () => showToast(t('common.saveFailed'), 'error'),
    );

  // The current step and the next two moves (rests only show while they're running).
  const upcoming = () =>
    steps()
      .map((s, i) => ({ s, i }))
      .filter(({ s, i }) => i >= index() && (i === index() || s.type === 'move'))
      .slice(0, 3);
  const mediaKey = () => {
    const s = step();
    return s.type === 'rest' ? s.next : s.key;
  };
  const segments = () =>
    SECTIONS.map((section) => {
      const idx = steps().flatMap((s, i) => (s.section === section ? [i] : []));
      const done = endMs() !== null ? idx.length : idx.filter((i) => i < index()).length;
      return { section, size: idx.length, fill: idx.length ? done / idx.length : 0 };
    });

  return (
    <div class="fixed inset-0 overflow-hidden bg-black text-white">
      <Show when={endMs() === null ? mediaKey() : 'hero'} keyed>
        {(key) => (key === 'hero' ? <Photo src={heroPhoto('strength')} loop={heroLoop('strength')} class="absolute inset-0" /> : <Photo src={exercisePhoto(key)} loop={exerciseLoop(key)} class="absolute inset-0" />)}
      </Show>
      <div class="absolute inset-0 bg-linear-to-b from-black/80 via-black/25 to-black/90" />

      <div class="relative mx-auto flex h-full max-w-2xl flex-col px-4 pt-[calc(10px+env(safe-area-inset-top))] pb-[calc(16px+env(safe-area-inset-bottom))]">
        <header class="flex items-center gap-3">
          <button type="button" aria-label={t('workout.closeWorkout')} title={t('workout.closeWorkout')} onClick={quit} class={`grid size-11 shrink-0 place-items-center rounded-full transition-transform duration-150 ease-out active:scale-95 ${glass}`}>
            <X size={22} aria-hidden="true" />
          </button>
          <p class="tabular font-display text-3xl leading-none">
            {clock(activeMs() / 1000)} · {percent()}%
          </p>
          <Show when={endMs() === null}>
            <button type="button" onClick={skipSection} class="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-white/85 transition-colors hover:text-white">
              <SkipForward size={18} aria-hidden="true" />
              {t('workout.skipSection')}
            </button>
          </Show>
        </header>

        {/* One segment per section, sized by its step count. */}
        <div role="progressbar" aria-label={t('workout.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent()} class="mt-4 flex gap-1.5">
          <For each={segments()}>
            {(seg) => (
              <span class="h-1.5 overflow-hidden rounded-full bg-white/25" style={{ 'flex-grow': seg.size }}>
                <span class="block h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${seg.fill})` }} />
              </span>
            )}
          </For>
        </div>

        <Show
          when={endMs() === null}
          fallback={
            <div class="mt-auto">
              <h1 class="font-display text-6xl leading-[0.9]">{t('workout.finishedTitle')}</h1>
              <p class="mt-3 max-w-sm text-white/80">{t('workout.finishedBody')}</p>
              <dl class="mt-6 grid grid-cols-2 gap-4">
                <div>
                  <dt class="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">{t('workout.totalTime')}</dt>
                  <dd class="tabular font-display text-5xl leading-none">{clock((endMs() ?? 0) / 1000)}</dd>
                </div>
                <div>
                  <dt class="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">{t('workout.setsDone')}</dt>
                  <dd class="tabular font-display text-5xl leading-none">{setsDone()}</dd>
                </div>
              </dl>
              <div class="mt-8 grid gap-2">
                <Button class="min-h-14 rounded-full text-lg uppercase" onClick={saveSession} disabled={save.isPending}>
                  {save.isPending ? t('common.saving') : t('workout.saveSession')}
                </Button>
                <Button variant="ghost" class="min-h-12 rounded-full text-white! hover:bg-white/10" onClick={() => navigate('/app/workout', { replace: true })}>
                  {t('workout.closeWithoutSaving')}
                </Button>
              </div>
            </div>
          }
        >
          <h1 class="mt-8 font-display text-5xl leading-none">{tk(`workout.sections.${step().section}`)}</h1>
          <p class="mt-3">
            <span class="rounded-md bg-white/15 px-3 py-1 text-sm font-semibold backdrop-blur-sm">{t('workout.noEquipment')}</span>
          </p>

          <ol class="-mx-4 mt-5">
            <For each={upcoming()}>
              {({ s, i }) => {
                const d = describe(s);
                return (
                  <li class={`border-l-4 px-4 py-3 ${i === index() ? 'border-primary bg-primary/20' : 'border-transparent'}`} aria-current={i === index() ? 'step' : undefined}>
                    <p class="text-xl font-semibold">
                      <Show when={d.prefix}>
                        <span class="tabular mr-1.5 text-primary">{d.prefix}</span>
                      </Show>
                      {d.title}
                    </p>
                    <Show when={d.sub}>
                      <p class="tabular text-white/70">{d.sub}</p>
                    </Show>
                  </li>
                );
              }}
            </For>
          </ol>
          <p class="sr-only" aria-live="polite">
            {describe(step()).title}
          </p>

          <div class="mt-auto flex items-end justify-between gap-4">
            <div>
              <Show when={pauseFrom() !== null || step().type === 'rest'}>
                <p class="text-sm font-bold tracking-[0.14em] text-white/70 uppercase">{pauseFrom() !== null ? t('workout.paused') : t('workout.rest')}</p>
              </Show>
              <p class="tabular font-display text-[96px] leading-[0.85]">
                <Switch>
                  <Match when={remainingS() !== null}>{clock(Math.ceil(remainingS()!))}</Match>
                  <Match when={step().type === 'move'}>{describe(step()).prefix}</Match>
                </Switch>
              </p>
              <Show when={step().type === 'rest'}>
                <p class="mt-2 text-white/80">{t('workout.restNext', { name: name(mediaKey()) })}</p>
              </Show>
            </div>
            <button
              type="button"
              aria-label={pauseFrom() !== null ? t('workout.resume') : t('workout.pause')}
              title={pauseFrom() !== null ? t('workout.resume') : t('workout.pause')}
              onClick={togglePause}
              class={`grid size-16 shrink-0 place-items-center rounded-full transition-transform duration-150 ease-out active:scale-95 ${glass}`}
            >
              <Show when={pauseFrom() !== null} fallback={<Pause size={26} aria-hidden="true" />}>
                <Play size={26} aria-hidden="true" />
              </Show>
            </button>
          </div>

          <Button class="mt-5 min-h-14 w-full rounded-full text-lg uppercase" onClick={next}>
            {step().type === 'rest' ? t('workout.skipRest') : step().seconds ? t('workout.skip') : t('workout.repsDone')}
          </Button>
        </Show>
      </div>
    </div>
  );
};

export default StrengthPlayer;
