import { createSignal, onCleanup, Show, type Component } from 'solid-js';

import Logo from '@/components/atoms/Logo';
import { t } from '@/i18n';
import { heroLoop, heroPhoto } from '@/lib/media';

const SHOW_MS = 1000;
const FADE_MS = 300;

/** Loading screen on app start: the walk loop for one second, then it fades out and unmounts. */
const Splash: Component = () => {
  const [leaving, setLeaving] = createSignal(false);
  const [gone, setGone] = createSignal(false);
  const [ready, setReady] = createSignal(false);
  const timers = [setTimeout(() => setLeaving(true), SHOW_MS), setTimeout(() => setGone(true), SHOW_MS + FADE_MS)];
  onCleanup(() => timers.forEach(clearTimeout));

  return (
    <Show when={!gone()}>
      <div
        role="status"
        class={`fixed inset-0 z-100 bg-ink text-white transition-opacity duration-300 ease-out ${leaving() ? 'pointer-events-none opacity-0' : ''}`}
      >
        {/* The GIF alone: the still photo is framed differently, so crossfading the two would show a double image. */}
        <img
          src={matchMedia('(prefers-reduced-motion: reduce)').matches ? heroPhoto('walk') : heroLoop('walk')}
          alt=""
          onLoad={() => setReady(true)}
          class={`absolute inset-0 size-full object-cover transition-opacity duration-300 ease-out ${ready() ? 'opacity-100' : 'opacity-0'}`}
        />
        <div class="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />
        <div class="absolute inset-x-0 bottom-0 mx-auto max-w-xl px-8 pb-[calc(3rem+env(safe-area-inset-bottom))]">
          <Logo class="text-5xl" />
          <p class="mt-3 text-lg font-medium text-white/80">{t('common.tagline')}</p>
          <div class="mt-6 h-1 overflow-hidden rounded-full bg-white/20">
            <div class="splash-bar h-full origin-left rounded-full bg-lime" />
          </div>
          <span class="sr-only">{t('common.loading')}</span>
        </div>
      </div>
    </Show>
  );
};

export default Splash;
