import { createSignal, Show, type Component } from 'solid-js';

type Toast = { text: string; tone: 'ok' | 'error' };

const [toast, setToast] = createSignal<Toast | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

export const showToast = (text: string, tone: Toast['tone'] = 'ok') => {
  setToast({ text, tone });
  clearTimeout(timer);
  timer = setTimeout(() => setToast(null), tone === 'error' ? 6000 : 3000);
};

/** Render once per layout. Sits above the mobile tab bar. */
export const Toaster: Component = () => (
  <div
    role="status"
    aria-live="polite"
    class="pointer-events-none fixed inset-x-0 bottom-[calc(80px+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 lg:bottom-6"
  >
    <Show when={toast()} keyed>
      {(item) => (
        <p
          class={`rounded-full px-4 py-2.5 text-sm font-semibold shadow-lg [animation:fade-in_150ms_ease-out] ${item.tone === 'error' ? 'bg-danger text-on-danger' : 'bg-navy text-white dark:bg-cloud dark:text-navy'}`}
        >
          {item.text}
        </p>
      )}
    </Show>
  </div>
);
