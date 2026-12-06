import type { Component, JSX } from 'solid-js';

// Same surface as the grouped lists: rounded, hairline ring, no heavy border.
const Card: Component<{ class?: string; id?: string; children: JSX.Element }> = (props) => (
  <div id={props.id} class={`min-w-0 rounded-2xl bg-surface p-4 ring-1 ring-border ${props.class ?? ''}`}>{props.children}</div>
);

export default Card;
