import { createSignal, createUniqueId, type Component } from 'solid-js';

import Button from '@/components/atoms/Button';
import { t } from '@/i18n';

type Options = { message: string; confirmLabel: string; danger?: boolean };

const [current, setCurrent] = createSignal<Options>({ message: '', confirmLabel: '' });
let dialog: HTMLDialogElement | undefined;
let resolve: ((ok: boolean) => void) | undefined;

/** Our own confirm(): resolves true only when the confirm button is pressed. Needs <ConfirmHost /> mounted once. */
export const askConfirm = (opts: Options) => {
  resolve?.(false); // a newer question replaces an unanswered one
  setCurrent(opts);
  if (dialog && !dialog.open) dialog.showModal();
  return new Promise<boolean>((r) => (resolve = r));
};

/**
 * Native modal <dialog>: focus trap, Escape and focus return come from the browser.
 * Cancel gets focus first, so Enter never confirms a destructive action by accident. Motion lives in index.css.
 */
export const ConfirmHost: Component = () => {
  const id = createUniqueId();
  return (
    <dialog
      ref={dialog}
      role="alertdialog"
      aria-labelledby={id}
      class="confirm w-[min(22rem,calc(100%-2rem))] rounded-3xl border-0 bg-surface p-6 text-foreground ring-1 ring-border"
      onClose={() => {
        resolve?.(dialog!.returnValue === 'ok');
        resolve = undefined;
        dialog!.returnValue = '';
      }}
      onClick={(e) => e.target === dialog && dialog.close()}
    >
      <p id={id} class="text-lg leading-snug font-semibold text-pretty">{current().message}</p>
      <div class="mt-6 grid grid-cols-2 gap-2">
        <Button variant="secondary" autofocus class="min-h-12 rounded-full!" onClick={() => dialog!.close()}>
          {t('common.cancel')}
        </Button>
        <Button variant={current().danger ? 'danger' : 'primary'} class="min-h-12 rounded-full!" onClick={() => dialog!.close('ok')}>
          {current().confirmLabel}
        </Button>
      </div>
    </dialog>
  );
};
