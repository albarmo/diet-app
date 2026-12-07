import type { Component, JSX } from 'solid-js';

// Progress ring of r=18 in a 44 box; the stroke is drawn by offsetting the dash.
const C = 2 * Math.PI * 18;

/** Circular progress (0–1) with content in the middle. Decorative: say the value in text next to it. */
const Ring: Component<{ value: number; children?: JSX.Element; class?: string }> = (props) => (
  <span class={`relative grid shrink-0 place-items-center ${props.class ?? 'size-11'}`}>
    <svg viewBox="0 0 44 44" class="absolute inset-0 -rotate-90" aria-hidden="true">
      <circle cx="22" cy="22" r="18" fill="none" stroke-width="4" class="stroke-foreground/15" />
      <circle
        cx="22"
        cy="22"
        r="18"
        fill="none"
        stroke-width="4"
        stroke-linecap="round"
        stroke-dasharray={String(C)}
        stroke-dashoffset={C * (1 - props.value)}
        class="stroke-chart-actual transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
      />
    </svg>
    {props.children}
  </span>
);

export default Ring;
