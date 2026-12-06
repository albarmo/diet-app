import type { Component, JSX } from 'solid-js';

const Card: Component<{ class?: string; id?: string; children: JSX.Element }> = (props) => (
  <section id={props.id} class={`min-w-0 rounded-lg border border-border bg-surface p-5 ${props.class ?? ''}`}>{props.children}</section>
);

export default Card;
