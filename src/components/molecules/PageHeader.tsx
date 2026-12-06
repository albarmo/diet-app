import { Show, type Component, type JSX } from 'solid-js';

const PageHeader: Component<{ title: string; eyebrow?: JSX.Element; action?: JSX.Element; children?: JSX.Element }> = (props) => (
  <header class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div class="min-w-0">
      <Show when={props.eyebrow}>
        <div class="mb-2">{props.eyebrow}</div>
      </Show>
      <h1 class="font-display text-[28px] font-extrabold leading-tight tracking-tight lg:text-4xl">{props.title}</h1>
      {props.children}
    </div>
    {props.action}
  </header>
);

export default PageHeader;
