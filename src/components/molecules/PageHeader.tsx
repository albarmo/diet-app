import { Show, type Component, type JSX } from 'solid-js';

/** App-style page header: a small context line above a large title, an optional action on the right. */
const PageHeader: Component<{ title: string; eyebrow?: JSX.Element; action?: JSX.Element; children?: JSX.Element }> = (props) => (
  <header class="mb-4 flex items-end justify-between gap-3">
    <div class="min-w-0">
      <Show when={props.eyebrow}>
        <p class="text-sm font-semibold text-muted">{props.eyebrow}</p>
      </Show>
      <h1 class="font-display text-4xl leading-none">{props.title}</h1>
      {props.children}
    </div>
    <Show when={props.action}>
      <div class="shrink-0">{props.action}</div>
    </Show>
  </header>
);

export default PageHeader;
