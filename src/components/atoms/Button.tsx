import { splitProps, type Component, type JSX } from 'solid-js';

type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' };

const variants = {
  primary: 'bg-accent text-accent-foreground hover:opacity-90',
  ghost: 'border border-border hover:bg-surface',
};

const Button: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['variant', 'class']);
  return (
    <button
      type="button"
      {...rest}
      class={`rounded-card px-4 py-2 font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 ${variants[local.variant ?? 'primary']} ${local.class ?? ''}`}
    />
  );
};

export default Button;
