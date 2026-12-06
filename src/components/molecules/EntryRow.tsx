import { Show, type Component, type JSX } from 'solid-js';
import { Pencil, Trash2 } from 'lucide-solid';

import IconButton from '@/components/atoms/IconButton';
import { askConfirm } from '@/components/organisms/ConfirmDialog';
import { t } from '@/i18n';

type Props = { title: JSX.Element; meta?: JSX.Element; value: JSX.Element; onEdit: () => void; onDelete: () => void };

const EntryRow: Component<Props> = (props) => (
  <li class="flex min-h-14 items-center gap-1 py-1.5 pr-1 pl-4">
    <div class="min-w-0 flex-1">
      <p class="truncate font-medium">{props.title}</p>
      <Show when={props.meta}>
        <p class="text-xs text-muted">{props.meta}</p>
      </Show>
    </div>
    <p class="tabular shrink-0 text-right text-sm font-semibold">{props.value}</p>
    <IconButton label={t('common.edit')} onClick={props.onEdit}>
      <Pencil size={18} />
    </IconButton>
    <IconButton label={t('common.delete')} class="text-danger" onClick={async () => (await askConfirm({ message: t('common.confirmDelete'), confirmLabel: t('common.delete'), danger: true })) && props.onDelete()}>
      <Trash2 size={18} />
    </IconButton>
  </li>
);

export default EntryRow;
