import { splitProps, type Component, type JSX } from 'solid-js';

type Props = JSX.InputHTMLAttributes<HTMLInputElement> & { label: string };

const Input: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['label', 'class']);
  return (
    <label class="block text-sm font-medium">
      {local.label}
      <input
        {...rest}
        class={`mt-1.5 block w-full rounded-card border border-border bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-accent ${local.class ?? ''}`}
      />
    </label>
  );
};

export default Input;
