import { splitProps, type Component, type JSX } from 'solid-js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'pop';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:opacity-90',
  secondary: 'border border-control bg-surface text-foreground hover:bg-surface-muted',
  ghost: 'text-foreground hover:bg-surface-muted',
  danger: 'bg-danger text-on-danger hover:opacity-90',
  // Landing-only sticker style: lime fill, ink outline, offset shadow.
  pop: 'border-2 border-pop bg-lime text-on-lime shadow-pop hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-lg',
};

/** Shared so links (<A>) can look like buttons. */
export const buttonClass = (variant: ButtonVariant = 'primary', extra = '') =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-semibold whitespace-nowrap transition duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${extra}`;

type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant };

const Button: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['variant', 'class']);
  return <button type="button" {...rest} class={buttonClass(local.variant, local.class)} />;
};

export default Button;
