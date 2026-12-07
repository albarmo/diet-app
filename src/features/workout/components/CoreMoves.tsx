import { For, type Component } from 'solid-js';
import { A } from '@solidjs/router';

import Photo from '@/components/atoms/Photo';
import Section from '@/components/molecules/Section';
import { t, tk } from '@/i18n';
import { mainMoves } from '@/lib/exercises';
import { exercisePhoto } from '@/lib/media';
import { doseText } from './StrengthDetail';

/** Slider with every main strength move; each card opens the player with only that move. Stills only: eight GIFs are ~6 MB. */
const CoreMoves: Component<{ phaseIndex: number }> = (props) => (
  <Section title={t('workout.sections.main')}>
    {/* Bleeds to the screen edges on phones. Wide screens keep a thin scrollbar, because a mouse can't swipe. */}
    <ul class="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none] lg:mx-0 lg:scroll-px-1 lg:px-1 lg:pb-3 lg:[scrollbar-width:thin]">
      <For each={mainMoves(props.phaseIndex)}>
        {(x) => (
          <li class="w-36 shrink-0 snap-start">
            <A
              href={`/app/workout/strength/play?move=${x.key}&phase=${props.phaseIndex + 1}`}
              class="relative isolate flex aspect-3/4 flex-col justify-end overflow-hidden rounded-3xl p-3 text-white transition-transform duration-150 ease-out active:scale-[0.97]"
            >
              <Photo src={exercisePhoto(x.key)} class="absolute inset-0 -z-10" />
              <span class="scrim absolute inset-0 -z-10" />
              <span class="font-display text-xl leading-none">{tk(`common.exercises.${x.key}`)}</span>
              <span class="tabular mt-1 text-xs text-white/80">{doseText(x)}</span>
            </A>
          </li>
        )}
      </For>
    </ul>
  </Section>
);

export default CoreMoves;
