import type { Component } from 'solid-js';

// Mark + condensed wordmark. The mark file is a placeholder until the generated asset replaces it (docs/ASSETS.md).
const Logo: Component<{ class?: string }> = (props) => (
  <span class={`inline-flex items-center gap-2 font-display text-2xl leading-none ${props.class ?? ''}`}>
    <img src="/brand/logo-mark.svg" alt="" width="28" height="28" class="size-7" />
    ritme<span class="-ml-2 text-scarlet" aria-hidden="true">.</span>
  </span>
);

export default Logo;
