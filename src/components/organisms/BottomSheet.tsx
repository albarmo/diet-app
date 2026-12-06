import { createEffect, createUniqueId, type Component, type JSX } from 'solid-js';
import { X } from 'lucide-solid';

import IconButton from '@/components/atoms/IconButton';
import { t } from '@/i18n';

type Props = { open: boolean; title: string; onClose: () => void; children: JSX.Element };

// Native <dialog>: focus trap, Escape and focus return come from the browser.
// data-lenis-prevent lets the sheet scroll natively while Lenis runs on the page.
const BottomSheet: Component<Props> = (props) => {
  let dialog!: HTMLDialogElement;
  const titleId = createUniqueId();

  createEffect(() => {
    if (props.open && !dialog.open) dialog.showModal();
    else if (!props.open && dialog.open) dialog.close();
  });

  return (
    <dialog
      ref={dialog}
      class="sheet border-0 bg-surface p-0 text-foreground"
      aria-labelledby={titleId}
      data-lenis-prevent
      onClose={() => props.onClose()}
      onClick={(e) => e.target === dialog && dialog.close()}
    >
      <div class="flex items-center justify-between border-b border-border px-5 py-3">
        <h2 id={titleId} class="font-display text-2xl leading-none">{props.title}</h2>
        <IconButton label={t('common.close')} onClick={() => dialog.close()}>
          <X size={20} />
        </IconButton>
      </div>
      <div class="px-5 py-5">{props.children}</div>
    </dialog>
  );
};

export default BottomSheet;
