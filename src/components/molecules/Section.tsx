import { Show, type Component, type JSX } from 'solid-js';

type Props = { id?: string; title: string; lead?: string; action?: JSX.Element; class?: string; children: JSX.Element };

/** A titled block: the title sits above the content, as in grouped iOS lists. */
const Section: Component<Props> = (props) => (
  <section id={props.id} class={`min-w-0 scroll-mt-4 ${props.class ?? ''}`}>
    <div class="mb-2 flex items-end justify-between gap-3 px-1">
      <div class="min-w-0">
        <h2 class="font-display text-xl leading-none">{props.title}</h2>
        <Show when={props.lead}>
          <p class="mt-1 text-sm text-muted">{props.lead}</p>
        </Show>
      </div>
      {props.action}
    </div>
    {props.children}
  </section>
);

export default Section;
