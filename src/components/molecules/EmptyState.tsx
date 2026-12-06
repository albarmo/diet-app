import { Show, type Component, type JSX } from 'solid-js';

// `art` is one of public/brand/empty-*.svg (decorative).
const EmptyState: Component<{ text: string; art?: string; children?: JSX.Element }> = (props) => (
  <div class="flex flex-col items-center gap-3 rounded-md border border-dashed border-border px-4 py-6 text-center">
    <Show when={props.art}>
      <img src={props.art} alt="" aria-hidden="true" class="h-20 w-auto" loading="lazy" />
    </Show>
    <p class="text-sm text-muted">{props.text}</p>
    {props.children}
  </div>
);

export default EmptyState;
