import type { Component, JSX } from 'solid-js';

// Editorial label: small, bold, uppercase.
const tones = {
  accent: 'bg-primary text-on-primary',
  sky: 'bg-sky-deep text-white',
  sage: 'bg-surface-muted text-foreground',
  outline: 'border border-current',
};

const Badge: Component<{ tone?: keyof typeof tones; class?: string; children: JSX.Element }> = (props) => (
  <span class={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${tones[props.tone ?? 'sage']} ${props.class ?? ''}`}>
    {props.children}
  </span>
);

export default Badge;
