import type { Component } from 'solid-js';

type Props = {
  /** 0–100, or null when there is no target (renders an empty track, no percentage). */
  percent: number | null;
  /** Readable value for screen readers, e.g. "85 of 130 g". */
  label: string;
  /** Tailwind bg class for the fill. */
  fill?: string;
  track?: string;
};

const ProgressBar: Component<Props> = (props) => (
  <div
    role="progressbar"
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={props.percent === null ? undefined : Math.round(props.percent)}
    aria-valuetext={props.label}
    class={`h-2.5 overflow-hidden rounded-full ${props.track ?? 'bg-surface-muted'}`}
  >
    <div
      class={`h-full rounded-full transition-[width] duration-300 ease-out ${props.fill ?? 'bg-primary'}`}
      style={{ width: `${props.percent ?? 0}%` }}
    />
  </div>
);

export default ProgressBar;
