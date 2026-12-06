import { splitProps, type Component, type JSX } from 'solid-js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'light';

const variants: Record<ButtonVariant, string> = {
  // The one scarlet action on a screen.
  primary: 'bg-primary text-on-primary hover:brightness-110',
  secondary: 'border border-control bg-surface text-foreground hover:bg-surface-muted',
  ghost: 'text-foreground hover:bg-surface-muted',
  danger: 'bg-danger text-on-danger hover:opacity-90',
  // Outline for sky/photo backgrounds.
  light: 'border-2 border-white text-white hover:bg-white hover:text-navy',
};

/** Shared so links (<A>) can look like buttons. */
export const buttonClass = (variant: ButtonVariant = 'primary', extra = '') =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 font-semibold whitespace-nowrap transition duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${extra}`;

type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant };

const Button: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['variant', 'class']);
  return <button type="button" {...rest} class={buttonClass(local.variant, local.class)} />;
};

export default Button;
