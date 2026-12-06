import type { Component } from 'solid-js';

// Brand graphic: parallel arcs with rounded ends. Decorative only. `draw` animates the stroke in on mount.
const RhythmLines: Component<{ class?: string; draw?: boolean; stroke?: number }> = (props) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 200 200"
    fill="none"
    stroke="currentColor"
    stroke-width={props.stroke ?? 10}
    stroke-linecap="round"
    class={`pointer-events-none ${props.draw ? 'draw' : ''} ${props.class ?? ''}`}
  >
    <path d="M20 180C20 90 90 20 180 20" />
    <path d="M50 180c0-72 58-130 130-130" />
    <path d="M80 180c0-55 45-100 100-100" />
  </svg>
);

export default RhythmLines;
