import { For, type Component } from 'solid-js';

import { t } from '@/i18n';

// Decorative ticker (aria-hidden): the same phrases appear in the page content.
const Row: Component<{ items: string[]; reverse?: boolean; class?: string }> = (props) => (
  <div class={`flex overflow-hidden py-4 ${props.class ?? ''}`}>
    {/* 4 copies so a -50% loop always covers wide screens. */}
    <div class={`flex shrink-0 ${props.reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}>
      <For each={[...props.items, ...props.items, ...props.items, ...props.items]}>
        {(item) => (
          <span class="flex shrink-0 items-center gap-6 px-6 font-display text-2xl font-extrabold tracking-tight whitespace-nowrap uppercase sm:text-4xl">
            {item}
            <span class="size-3 rounded-full bg-current" />
          </span>
        )}
      </For>
    </div>
  </div>
);

const Marquee: Component = () => {
  const items = () => [t('landing.marquee1'), t('landing.marquee2'), t('landing.marquee3'), t('landing.marquee4'), t('landing.marquee5')];
  return (
    <section aria-hidden="true" class="relative overflow-hidden bg-forest py-6 text-ivory">
      <Row items={items()} />
      <Row items={[...items()].reverse()} reverse class="-mx-4 -rotate-2 bg-lime text-on-lime" />
    </section>
  );
};

export default Marquee;
