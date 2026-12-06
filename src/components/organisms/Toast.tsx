import { createSignal, Show, type Component } from 'solid-js';

type Toast = { text: string; tone: 'ok' | 'error' };

const [toast, setToast] = createSignal<Toast | null>(null);
const [visible, setVisible] = createSignal(false);
let timer: ReturnType<typeof setTimeout> | undefined;

export const showToast = (text: string, tone: Toast['tone'] = 'ok') => {
  setToast({ text, tone });
  setVisible(true);
  clearTimeout(timer);
  timer = setTimeout(() => setVisible(false), tone === 'error' ? 6000 : 3000);
};

/**
 * Render once per layout. Sits above the mobile tab bar.
 * The pill stays mounted and uses transitions (not keyframes), so a new toast mid-exit retargets
 * instead of restarting, and the last message fades out rather than vanishing. Exit is faster than enter.
 */
export const Toaster: Component = () => (
  <div
    role="status"
    aria-live="polite"
    class="pointer-events-none fixed inset-x-0 bottom-[calc(116px+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 lg:bottom-6"
  >
    <p
      data-show={visible()}
      class={`invisible translate-y-2 rounded-full px-4 py-2.5 text-sm font-semibold opacity-0 shadow-lg transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:translate-y-0 data-[show=true]:visible data-[show=true]:translate-y-0 data-[show=true]:opacity-100 data-[show=true]:duration-[400ms] data-[show=true]:ease-[ease] ${toast()?.tone === 'error' ? 'bg-danger text-on-danger' : 'bg-navy text-white dark:bg-cloud dark:text-navy'}`}
    >
      {/* Keyed so the same message twice is announced twice. */}
      <Show when={toast()} keyed>
        {(item) => item.text}
      </Show>
    </p>
  </div>
);
