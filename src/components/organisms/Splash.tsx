import { createSignal, onCleanup, Show, type Component } from 'solid-js';

import { t } from '@/i18n';

const SHOW_MS = 1000;
const FADE_MS = 300;

// The two strokes of public/brand/logo-mark.svg, inline because an <img> cannot be drawn stroke by stroke.
const LONG_STRIDE = 'M14 40V26a12 12 0 0 1 12-12h8';
const SHORT_STRIDE = 'M24 40v-9a7 7 0 0 1 7-7h3';

/**
 * Loading screen on app start: the logo draws itself stride by stride for one second, then it fades out and unmounts.
 * The background is the manifest's, so an installed app opens without a colour jump.
 */
const Splash: Component = () => {
  const [leaving, setLeaving] = createSignal(false);
  const [gone, setGone] = createSignal(false);
  const timers = [setTimeout(() => setLeaving(true), SHOW_MS), setTimeout(() => setGone(true), SHOW_MS + FADE_MS)];
  onCleanup(() => timers.forEach(clearTimeout));

  return (
    <Show when={!gone()}>
      <div
        role="status"
        class={`fixed inset-0 z-100 flex flex-col items-center bg-[#0a0a0b] px-8 pt-[env(safe-area-inset-top)] pb-[calc(2.5rem+env(safe-area-inset-bottom))] text-center text-white transition-opacity duration-300 ease-out ${leaving() ? 'pointer-events-none opacity-0' : ''}`}
      >
        <div class={`my-auto flex flex-col items-center transition-transform duration-300 ease-out motion-reduce:transition-none ${leaving() ? 'scale-105 motion-reduce:scale-100' : ''}`}>
          {/* Cropped to the strokes, so the mark is optically centred over the wordmark. */}
          <svg viewBox="10 10 28 34" class="h-[min(13rem,34dvh)]" fill="none" stroke-width="7" stroke-linecap="round" aria-hidden="true">
            <path d={LONG_STRIDE} class="stroke-white/10" />
            <path d={SHORT_STRIDE} class="stroke-white/10" />
            <path d={LONG_STRIDE} pathLength="1" class="splash-stride stroke-lime" />
            <path d={SHORT_STRIDE} pathLength="1" class="splash-stride stroke-white [--delay:200ms]" />
          </svg>
          <p class="splash-rise mt-7 font-display text-7xl leading-none [--delay:200ms]" aria-hidden="true">ritme</p>
        </div>
        <p class="splash-rise font-medium text-white/70 [--delay:300ms]">{t('common.tagline')}</p>
        <span class="sr-only">{t('common.loading')}</span>
      </div>
    </Show>
  );
};

export default Splash;
