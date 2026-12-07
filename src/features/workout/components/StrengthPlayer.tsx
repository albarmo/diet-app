import { batch, createEffect, createMemo, createSignal, For, onCleanup, Show, type Component } from 'solid-js';
import { useLocation, useNavigate, useSearchParams } from '@solidjs/router';
import { Pause, Play, SkipForward, X } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import Photo from '@/components/atoms/Photo';
import { askConfirm } from '@/components/organisms/ConfirmDialog';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { today } from '@/lib/dates';
import { mainMoves, mainSteps, SECTIONS, sessionSteps, type Step } from '@/lib/exercises';
import { clock } from '@/lib/geo';
import { exerciseLoop, exercisePhoto, heroLoop, heroPhoto } from '@/lib/media';
import { holdScreen, releaseScreen } from '@/lib/wakeLock';
import { useSaveEntry } from '@/services/queries';
import { usePhaseIndex } from './StrengthDetail';

const name = (key: string) => tk(`common.exercises.${key}`);
const round = 'grid shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-white/15 transition-transform duration-150 ease-out active:scale-95';

/** Text for a step: "Push up" with "Set 1 of 3 · per side" underneath. */
const describe = (s: Step) => {
  if (s.type === 'rest') return { title: t('workout.rest'), sub: '' };
  const sub = [
    s.seconds ? t('workout.secondsShort', { n: s.seconds }) : null,
    s.sets > 1 ? t('workout.setOf', { set: s.set, sets: s.sets }) : null,
    s.perSide ? t('workout.perSide') : null,
  ];
  return { title: name(s.key), sub: sub.filter(Boolean).join(' · ') };
};

/**
 * Continues a loop's wall and floor past its sides: the average colour of each side's outer 5%, row by row,
 * stretched across the screen. Eight columns keep the left-to-right colour change in the middle, hidden behind the loop.
 */
const Backdrop: Component<{ src: string }> = (props) => {
  let canvas!: HTMLCanvasElement;
  const img = new Image();
  img.onload = () => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const strip = img.naturalWidth * 0.05;
    [0, img.naturalWidth - strip].forEach((from, side) => {
      for (let i = 0; i < 20; i++) {
        ctx.globalAlpha = 1 / (i + 1); // running average of 20 columns
        ctx.drawImage(img, from + (strip * i) / 20, 0, 1, img.naturalHeight, side * 4, 0, 4, canvas.height);
      }
    });
  };
  img.src = props.src;
  return <canvas ref={canvas} width="8" height="40" aria-hidden="true" class="loop-fade absolute top-0 left-1/2 h-full w-[200vw] max-w-none -translate-x-1/2 blur-xl" />;
};

/**
 * Guided strength session, full screen: the current move's loop with nothing drawn over it, and the controls in
 * a panel below it (beside it in landscape). The loop's studio runs on across the
 * screen (Backdrop, .studio), so it has no visible edge. Timed steps advance on their own; rep steps wait for "Done". Clock math uses
 * wall time minus pauses, so a throttled interval never drifts the timer.
 * `?move=pushup` plays only that move; it is not saved, because one move is not a strength session.
 */
const StrengthPlayer: Component = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const save = useSaveEntry('workouts');
  const phaseIndex = usePhaseIndex();
  const [params] = useSearchParams();
  const single = () => mainMoves(phaseIndex()).find((x) => x.key === params.move);
  const steps = createMemo(() => {
    const move = single();
    return move ? mainSteps([move]) : sessionSteps(phaseIndex());
  });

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
  const reps = () => {
    const s = step();
    return s.type === 'move' ? s.reps : undefined;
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
    navigate(single() ? '/app/workout' : `/app/workout/strength${location.search}`, { replace: true });
  const saveSession = () =>
    save.mutateAsync({ date: today(), kind: 'strength', minutes: Math.max(1, Math.round((endMs() ?? 0) / 60_000)) }).then(
      () => {
        showToast(t('common.saved'));
        navigate('/app/workout', { replace: true });
      },
      () => showToast(t('common.saveFailed'), 'error'),
    );

  const nextMove = () => steps().find((s, i) => i > index() && s.type === 'move');
  const mediaKey = () => {
    const s = step();
    return s.type === 'rest' ? s.next : s.key;
  };
  const segments = () =>
    SECTIONS.map((section) => {
      const idx = steps().flatMap((s, i) => (s.section === section ? [i] : []));
      const done = endMs() !== null ? idx.length : idx.filter((i) => i < index()).length;
      return { section, size: idx.length, fill: idx.length ? done / idx.length : 0 };
    }).filter((seg) => seg.size);

  return (
    <div class="studio fixed inset-0 overflow-hidden text-white">
      <div class="mx-auto flex h-full max-w-2xl flex-col pt-[calc(10px+env(safe-area-inset-top))] pb-[calc(16px+env(safe-area-inset-bottom))] landscape:max-w-5xl landscape:pr-[env(safe-area-inset-right)] landscape:pl-[env(safe-area-inset-left)]">
        <header class="flex items-center gap-2 px-4">
          <button type="button" aria-label={t('workout.closeWorkout')} title={t('workout.closeWorkout')} onClick={quit} class={`size-11 ${round}`}>
            <X size={22} aria-hidden="true" />
          </button>
          <p class="tabular font-display text-2xl leading-none whitespace-nowrap">
            {clock(activeMs() / 1000)} · {percent()}%
          </p>
          <Show when={endMs() === null && !single()}>
            <button type="button" onClick={skipSection} class="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm whitespace-nowrap font-semibold text-white/85 transition-colors hover:text-white">
              <SkipForward size={18} aria-hidden="true" />
              {t('workout.skipSection')}
            </button>
          </Show>
        </header>

        {/* One segment per section, sized by its step count. */}
        <div role="progressbar" aria-label={t('workout.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent()} class="mx-4 mt-2 flex gap-1.5">
          <For each={segments()}>
            {(seg) => (
              <span class="h-1.5 overflow-hidden rounded-full bg-white/25" style={{ 'flex-grow': seg.size }}>
                <span class="block h-full origin-left rounded-full bg-lime transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${seg.fill})` }} />
              </span>
            )}
          </For>
        </div>

        <div class="mt-3 flex min-h-0 flex-1 flex-col gap-3 landscape:flex-row landscape:gap-6 landscape:px-4">
          <div class="loop-stage min-h-0 min-w-0 flex-1">
            <Show when={endMs() === null || single() ? mediaKey() : 'hero'} keyed>
              {(key) => {
                const loop = key === 'hero' ? heroLoop('strength') : exerciseLoop(key);
                return (
                  <div class="loop-fit relative">
                    <Backdrop src={loop} />
                    <Photo src={key === 'hero' ? heroPhoto('strength') : exercisePhoto(key)} loop={loop} class="loop-fade loop-sides absolute inset-0 bg-none!" />
                  </div>
                );
              }}
            </Show>
          </div>

          <div class="relative shrink-0 px-4 landscape:flex landscape:w-88 landscape:flex-col landscape:justify-center landscape:overflow-y-auto landscape:px-0">
            <Show
              when={endMs() === null}
              fallback={
                <>
                  <h1 class="font-display text-4xl leading-none">{t('workout.finishedTitle')}</h1>
                  <p class="mt-2 text-sm text-white/80">{t(single() ? 'workout.finishedMove' : 'workout.finishedBody')}</p>
                  <dl class="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <dt class="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">{t('workout.totalTime')}</dt>
                      <dd class="tabular font-display text-4xl leading-none">{clock((endMs() ?? 0) / 1000)}</dd>
                    </div>
                    <div>
                      <dt class="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">{t('workout.setsDone')}</dt>
                      <dd class="tabular font-display text-4xl leading-none">{setsDone()}</dd>
                    </div>
                  </dl>
                  <div class="mt-4 grid gap-1">
                    <Show
                      when={!single()}
                      fallback={
                        <Button class="min-h-14 rounded-full! text-lg uppercase" onClick={quit}>
                          {t('workout.back')}
                        </Button>
                      }
                    >
                      <Button class="min-h-14 rounded-full! text-lg uppercase" onClick={saveSession} disabled={save.isPending}>
                        {save.isPending ? t('common.saving') : t('workout.saveSession')}
                      </Button>
                      <Button variant="ghost" class="rounded-full! text-white! hover:bg-white/10" onClick={() => navigate('/app/workout', { replace: true })}>
                        {t('workout.closeWithoutSaving')}
                      </Button>
                    </Show>
                  </div>
                </>
              }
            >
              {/* Every line keeps its height when empty, so the loop doesn't resize between steps. */}
              <p class="text-xs font-bold tracking-[0.14em] text-white/70 uppercase">
                {pauseFrom() !== null ? t('workout.paused') : tk(`workout.sections.${step().section}`)}
              </p>
              <h1 class="mt-1 truncate font-display text-2xl leading-9 min-[360px]:text-3xl">{describe(step()).title}</h1>
              <p class="tabular min-h-6 text-white/70">{describe(step()).sub}</p>
              <p class="sr-only" aria-live="polite">
                {describe(step()).title}
              </p>

              <div class="mt-3 flex items-center justify-between gap-4">
                <p class="tabular h-18 font-display text-[80px] leading-18">{remainingS() !== null ? clock(Math.ceil(remainingS()!)) : `${reps()}×`}</p>
                <button
                  type="button"
                  aria-label={pauseFrom() !== null ? t('workout.resume') : t('workout.pause')}
                  title={pauseFrom() !== null ? t('workout.resume') : t('workout.pause')}
                  onClick={togglePause}
                  class={`size-16 ${round}`}
                >
                  <Show when={pauseFrom() !== null} fallback={<Pause size={26} aria-hidden="true" />}>
                    <Play size={26} aria-hidden="true" />
                  </Show>
                </button>
              </div>

              <p class="mt-2 min-h-5 truncate text-sm text-white/80">
                <Show when={nextMove()} keyed>{(s) => t('workout.restNext', { name: describe(s).title })}</Show>
              </p>
              <Button class="mt-3 min-h-14 w-full rounded-full! text-lg uppercase" onClick={next}>
                {step().type === 'rest' ? t('workout.skipRest') : step().seconds ? t('workout.skip') : t('workout.repsDone')}
              </Button>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StrengthPlayer;
