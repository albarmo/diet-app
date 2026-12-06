import { createUniqueId, Show, splitProps, type Component, type JSX } from 'solid-js';

/** `row`: label above a borderless value, for grouped lists (Settings). Default: a boxed field. */
type Props = JSX.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string; variant?: 'boxed' | 'row' };

const Input: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['label', 'error', 'hint', 'class', 'id', 'variant']);
  const row = () => local.variant === 'row';
  const id = local.id ?? createUniqueId();
  return (
    <div
      class={`${row() ? 'px-4 py-3 transition-colors duration-150 focus-within:bg-surface-muted/60 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-focus' : ''} ${local.class ?? ''}`}
    >
      <label for={id} class={row() ? 'text-xs font-medium text-muted' : 'text-sm font-medium'}>{local.label}</label>
      <input
        id={id}
        aria-invalid={local.error ? true : undefined}
        aria-describedby={local.error || local.hint ? `${id}-msg` : undefined}
        {...rest}
        class={
          row()
            ? 'tabular mt-0.5 block min-h-8 w-full bg-transparent p-0 text-base font-semibold outline-none'
            : `tabular mt-1.5 block min-h-11 w-full rounded-md border bg-surface px-3 py-2 text-base ${local.error ? 'border-danger' : 'border-control'}`
        }
      />
      <Show when={local.error || local.hint}>
        <p id={`${id}-msg`} class={`mt-1 text-xs ${local.error ? 'font-medium text-danger' : 'text-muted'}`}>
          {local.error ?? local.hint}
        </p>
      </Show>
    </div>
  );
};

export default Input;
