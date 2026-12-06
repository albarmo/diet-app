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
    {/* Full-width fill slid left (transform, not width: no layout per frame); the track clips it. */}
    <div
      class={`h-full w-full rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none ${props.fill ?? 'bg-primary'}`}
      style={{ transform: `translateX(${(props.percent ?? 0) - 100}%)` }}
    />
  </div>
);

export default ProgressBar;
