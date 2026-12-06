import { createUniqueId, Show, splitProps, type Component, type JSX } from 'solid-js';

type Props = JSX.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string };

const Input: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['label', 'error', 'hint', 'class', 'id']);
  const id = local.id ?? createUniqueId();
  return (
    <div class={local.class}>
      <label for={id} class="text-sm font-medium">{local.label}</label>
      <input
        id={id}
        aria-invalid={local.error ? true : undefined}
        aria-describedby={local.error || local.hint ? `${id}-msg` : undefined}
        {...rest}
        class={`tabular mt-1.5 block min-h-11 w-full rounded-md border bg-surface px-3 py-2 text-base ${local.error ? 'border-danger' : 'border-control'}`}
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
