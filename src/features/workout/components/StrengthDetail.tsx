import { For, type Component } from 'solid-js';
import { A, useLocation, useSearchParams } from '@solidjs/router';
import { X } from 'lucide-solid';

import { buttonClass } from '@/components/atoms/Button';
import Photo from '@/components/atoms/Photo';
import Section from '@/components/molecules/Section';
import { t, tk } from '@/i18n';
import { dayStatus } from '@/lib/calc';
import { ROUTINES, SECTIONS, sessionMinutes, sessionSteps, strengthRoutine, type Step } from '@/lib/exercises';
import { exercisePhoto, heroLoop, heroPhoto } from '@/lib/media';
import { useSettings } from '@/services/queries';
import { activeDate } from '@/store/activeDate';

type Move = Extract<Step, { type: 'move' }>;

export const doseText = (m: Pick<Move, 'sets' | 'reps' | 'seconds' | 'perSide'>) =>
  m.seconds
    ? m.sets > 1
      ? t('common.setsSeconds', { sets: m.sets, s: m.seconds })
      : t('workout.secondsShort', { n: m.seconds })
    : t(m.perSide ? 'common.setsRepsSide' : 'common.setsReps', { sets: m.sets, reps: m.reps ?? 0 });

/** The strength phase picked in the URL (`?phase=2`), else the selected date's phase (phase 1 outside the program). */
export const usePhaseIndex = () => {
  const settings = useSettings();
  const [params] = useSearchParams();
  return () => {
    const picked = Number(params.phase) - 1;
    if (ROUTINES[picked]) return picked;
    const s = settings.data;
    const d = s && dayStatus(s, activeDate());
    return d && d.status === 'active' ? d.phaseIndex : 0;
  };
};

const chip = 'rounded-md bg-white/15 px-3 py-1 backdrop-blur-sm';

/** Full-screen intro to the strength session: photo, what's in it, and the start button. */
const StrengthDetail: Component = () => {
  const phaseIndex = usePhaseIndex();
  const location = useLocation();
  const [, setParams] = useSearchParams();
  const steps = () => sessionSteps(phaseIndex());
  // One row per move and section (sets are folded into the dose).
  const moves = (section: Step['section']) =>
    steps().filter((s): s is Move => s.type === 'move' && s.section === section && s.set === 1);

  return (
    <div class="min-h-dvh bg-background pb-[calc(104px+env(safe-area-inset-bottom))]">
      <div class="relative h-[58dvh] min-h-80 lg:h-[460px]">
        <Photo src={heroPhoto('strength')} loop={heroLoop('strength')} class="absolute inset-0" />
        <div class="scrim absolute inset-0" />
        <A
          href="/app/workout"
          aria-label={t('workout.closeWorkout')}
          title={t('workout.closeWorkout')}
          class="absolute top-[calc(12px+env(safe-area-inset-top))] left-4 grid size-11 place-items-center rounded-full bg-black/40 text-white ring-1 ring-white/15 backdrop-blur transition-transform duration-150 ease-out active:scale-95"
        >
          <X size={22} aria-hidden="true" />
        </A>
        <div class="absolute inset-x-0 bottom-0 mx-auto max-w-2xl px-5 pb-6 text-white">
          <h1 class="font-display text-6xl leading-[0.9] lg:text-7xl">{tk('common.kinds.strength')}</h1>
          <p class="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
            <span class={chip}>{t('workout.noEquipment')}</span>
            <span class={`tabular ${chip}`}>{t('workout.approxMin', { n: sessionMinutes(steps()) })}</span>
            <span class={chip}>{t('workout.movesCount', { n: strengthRoutine(phaseIndex()).length })}</span>
          </p>
        </div>
      </div>

      <div class="mx-auto grid max-w-2xl gap-6 px-4 pt-5">
        <p class="text-sm text-muted">{t('workout.strengthLead')}</p>
        <div role="group" aria-label={t('workout.chooseLevel')} class="grid grid-cols-3 gap-1 rounded-full bg-surface-muted p-1">
          <For each={ROUTINES}>
            {(routine, i) => (
              <button
                type="button"
                aria-pressed={strengthRoutine(phaseIndex()) === routine}
                onClick={() => setParams({ phase: i() + 1 }, { replace: true })}
                class="min-h-11 rounded-full text-sm font-semibold text-muted transition-colors duration-150 aria-pressed:bg-surface aria-pressed:text-foreground aria-pressed:shadow-sm"
              >
                {t('common.phase', { n: i() + 1 })}
              </button>
            )}
          </For>
        </div>
        <For each={SECTIONS}>
          {(section) => (
            <Section title={tk(`workout.sections.${section}`)}>
              <ul class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
                <For each={moves(section)}>
                  {(m) => (
                    <li class="flex min-h-16 items-center gap-3 px-3 py-2">
                      <Photo src={exercisePhoto(m.key)} class="relative size-14 shrink-0 rounded-xl" />
                      <span class="min-w-0 flex-1 font-semibold">{tk(`common.exercises.${m.key}`)}</span>
                      <span class="tabular shrink-0 text-sm text-muted">{doseText(m)}</span>
                    </li>
                  )}
                </For>
              </ul>
            </Section>
          )}
        </For>
        <p class="px-1 text-xs text-muted">{t('common.exerciseNote')}</p>
      </div>

      <div class="fixed inset-x-0 bottom-0 z-20 bg-linear-to-t from-background via-background/95 to-transparent px-4 pt-8 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <A href={`/app/workout/strength/play${location.search}`} class={buttonClass('primary', 'mx-auto flex min-h-14 w-full max-w-2xl rounded-full text-lg tracking-wide uppercase')}>
          {t('workout.startWorkout')}
        </A>
      </div>
    </div>
  );
};

export default StrengthDetail;
