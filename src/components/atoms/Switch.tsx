import type { Component } from 'solid-js';

type Props = { checked: boolean; onChange: (on: boolean) => void; label: string; disabled?: boolean };

/** iOS-style on/off switch. The label is for screen readers; the visible label sits next to it in the row. */
const Switch: Component<Props> = (props) => (
  <button
    type="button"
    role="switch"
    aria-checked={props.checked}
    aria-label={props.label}
    disabled={props.disabled}
    onClick={() => props.onChange(!props.checked)}
    // 44px tap target around a 28px track.
    class="group grid h-11 w-14 shrink-0 place-items-center disabled:cursor-not-allowed disabled:opacity-50"
  >
    <span class="relative h-7 w-12 rounded-full bg-control/60 transition-colors duration-200 ease-out group-aria-checked:bg-chart-actual">
      <span class="absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out group-aria-checked:translate-x-5 motion-reduce:transition-none" />
    </span>
  </button>
);

export default Switch;
