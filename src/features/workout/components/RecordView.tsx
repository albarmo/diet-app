import { For, Match, onMount, Show, Switch, type Component } from 'solid-js';
import { A, useNavigate, useSearchParams } from '@solidjs/router';
import { ChevronLeft } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import { askConfirm } from '@/components/organisms/ConfirmDialog';
import { showToast, Toaster } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { clock, MAX_ACCURACY_M, pace } from '@/lib/geo';
import { num } from '@/lib/format';
import { useSaveEntry } from '@/services/queries';
import * as recorder from '@/store/recording';
import RouteMap from './RouteMap';

const KINDS: recorder.RecordKind[] = ['walk', 'run'];

const Stat: Component<{ label: string; value: string; unit?: string; big?: boolean }> = (props) => (
  <div class={props.big ? 'col-span-2 text-center' : 'text-center'}>
    <p class="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">{props.label}</p>
    <p class={`tabular font-display leading-none ${props.big ? 'mt-1 text-6xl' : 'mt-1 text-3xl'}`}>
      {props.value}
      <Show when={props.unit}>
        <span class="ml-1 font-sans text-sm font-semibold text-muted">{props.unit}</span>
      </Show>
    </p>
  </div>
);

/** Full-screen GPS recorder: map on top, live stats and thumb-reach controls below. */
const RecordView: Component = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const save = useSaveEntry('workouts');
  const phase = () => recorder.rec().phase;

  onMount(() => {
    if (phase() !== 'idle') return;
    if (recorder.draft()) return recorder.resumeDraft();
    if (params.kind === 'run' || params.kind === 'walk') recorder.setKind(params.kind);
  });

  const finish = async () => (await askConfirm({ message: t('workout.confirmFinish'), confirmLabel: t('workout.finish') })) && recorder.finish();
  const discard = async () => {
    if (!(await askConfirm({ message: t('workout.confirmDiscard'), confirmLabel: t('workout.discard'), danger: true }))) return;
    recorder.reset();
    navigate('/app/workout', { replace: true });
  };
  const saveActivity = () => {
    const entry = recorder.toEntry();
    save.mutateAsync(entry).then(
      () => {
        recorder.reset();
        showToast(t('common.saved'));
        navigate(`/app/workout/activity/${entry.id}`, { replace: true });
      },
      () => showToast(t('common.saveFailed'), 'error'),
    );
  };

  const status = () => {
    const err = recorder.gpsError();
    if (err) return { text: tk(`workout.${err}`), tone: 'text-danger' };
    const acc = recorder.position()?.acc;
    switch (phase()) {
      case 'idle':
        return { text: t('workout.keepScreenOn'), tone: 'text-muted' };
      case 'locating':
        return { text: acc && acc > MAX_ACCURACY_M ? t('workout.weakSignal', { m: Math.round(acc) }) : t('workout.locating'), tone: 'text-muted' };
      case 'paused':
        return { text: t('workout.paused'), tone: 'text-warning font-semibold' };
      case 'recording':
        if (!recorder.wakeLockSupported) return { text: t('workout.keepScreenOn'), tone: 'text-warning' };
        return { text: acc ? t('workout.gpsReady', { m: Math.round(acc) }) : t('workout.locating'), tone: 'text-muted' };
      default:
        return null;
    }
  };

  return (
    <div class="fixed inset-0 flex flex-col bg-background">
      <header class="flex items-center gap-1 px-2 pt-[calc(6px+env(safe-area-inset-top))] pb-1.5">
        <A href="/app/workout" aria-label={t('workout.back')} title={t('workout.back')} class="grid size-11 place-items-center rounded-full transition-transform duration-150 ease-out hover:bg-surface-muted active:scale-95">
          <ChevronLeft size={24} aria-hidden="true" />
        </A>
        <h1 class="font-display text-xl leading-none">{phase() === 'finished' ? t('workout.summary') : t('workout.record')}</h1>
      </header>

      <RouteMap class="min-h-0 flex-1" segments={recorder.rec().segments} position={phase() === 'finished' ? null : recorder.position()} follow={phase() !== 'finished'} />

      <section class="relative z-10 border-t border-border bg-surface px-4 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(0_0_0/0.12)]">
        <div class="mx-auto max-w-md">
          <Show when={phase() === 'idle'}>
            <div role="group" aria-label={t('workout.type')} class="mb-4 grid grid-cols-2 gap-1 rounded-full bg-surface-muted p-1">
              <For each={KINDS}>
                {(kind) => (
                  <button
                    type="button"
                    aria-pressed={recorder.rec().kind === kind}
                    onClick={() => recorder.setKind(kind)}
                    class="min-h-10 rounded-full text-sm font-semibold text-muted transition-colors duration-150 aria-pressed:bg-surface aria-pressed:text-foreground aria-pressed:shadow-sm"
                  >
                    {tk(`common.kinds.${kind}`)}
                  </button>
                )}
              </For>
            </div>
          </Show>

          <div class="grid grid-cols-2 gap-x-4 gap-y-3">
            <Stat big label={t('workout.time')} value={clock(recorder.movingS())} />
            <Stat label={t('workout.distance')} value={num(recorder.distanceM() / 1000, 2)} unit={t('workout.km')} />
            <Stat label={t('workout.pace')} value={pace(recorder.movingS(), recorder.distanceM())} unit={t('workout.perKm')} />
          </div>

          <Show when={status()}>
            {(s) => (
              <p role="status" class={`mt-3 text-center text-xs ${s().tone}`}>
                {s().text}
              </p>
            )}
          </Show>

          <div class="mt-4 grid grid-cols-2 gap-3">
            <Switch>
              <Match when={phase() === 'idle'}>
                <Button class="col-span-2 min-h-14 text-lg" onClick={recorder.locate}>
                  {t('workout.start')}
                </Button>
              </Match>
              <Match when={phase() === 'locating'}>
                <Button variant="ghost" class="min-h-14" onClick={recorder.reset}>
                  {t('common.cancel')}
                </Button>
                <Button variant="secondary" class="min-h-14" onClick={recorder.start}>
                  {t('workout.startAnyway')}
                </Button>
              </Match>
              <Match when={phase() === 'recording'}>
                <Button variant="secondary" class="min-h-14" onClick={recorder.pause}>
                  {t('workout.pause')}
                </Button>
                <Button class="min-h-14" onClick={finish}>
                  {t('workout.finish')}
                </Button>
              </Match>
              <Match when={phase() === 'paused'}>
                <Button class="min-h-14" onClick={recorder.resume}>
                  {t('workout.resume')}
                </Button>
                <Button variant="secondary" class="min-h-14" onClick={finish}>
                  {t('workout.finish')}
                </Button>
              </Match>
              <Match when={phase() === 'finished'}>
                <Button variant="ghost" class="min-h-14 text-danger!" onClick={discard} disabled={save.isPending}>
                  {t('workout.discard')}
                </Button>
                <Button class="min-h-14" onClick={saveActivity} disabled={save.isPending}>
                  {save.isPending ? t('common.saving') : t('workout.saveActivity')}
                </Button>
              </Match>
            </Switch>
          </div>
        </div>
      </section>
      <Toaster />
    </div>
  );
};

export default RecordView;
