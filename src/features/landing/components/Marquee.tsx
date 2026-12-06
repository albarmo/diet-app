import { For, type Component } from 'solid-js';

import { t } from '@/i18n';

// Decorative ticker (aria-hidden): the same phrases appear in the page content.
const Row: Component<{ items: string[]; reverse?: boolean; class?: string }> = (props) => (
  <div class={`flex overflow-hidden py-3 ${props.class ?? ''}`}>
    {/* 4 copies so a -50% loop always covers wide screens. */}
    <div class={`flex shrink-0 ${props.reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}>
      <For each={[...props.items, ...props.items, ...props.items, ...props.items]}>
        {(item) => (
          <span class="flex shrink-0 items-center gap-6 px-6 font-display text-3xl whitespace-nowrap sm:text-5xl">
            {item}
            <span class="size-2.5 rotate-45 bg-current" />
          </span>
        )}
      </For>
    </div>
  </div>
);

const Marquee: Component = () => {
  const items = () => [t('landing.marquee1'), t('landing.marquee2'), t('landing.marquee3'), t('landing.marquee4'), t('landing.marquee5')];
  return (
    <section aria-hidden="true" class="overflow-hidden">
      <Row items={items()} class="bg-primary text-on-primary" />
      <Row items={[...items()].reverse()} reverse class="border-b border-border bg-surface text-foreground" />
    </section>
  );
};

export default Marquee;
