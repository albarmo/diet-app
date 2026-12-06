import { splitProps, type Component, type JSX } from 'solid-js';

// Icon-only button: `label` is required because there is no visible text.
type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & { label: string };

const IconButton: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['label', 'class']);
  return (
    <button
      type="button"
      aria-label={local.label}
      title={local.label}
      {...rest}
      class={`inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground transition hover:bg-surface-muted active:scale-95 disabled:opacity-40 ${local.class ?? ''}`}
    />
  );
};

export default IconButton;
