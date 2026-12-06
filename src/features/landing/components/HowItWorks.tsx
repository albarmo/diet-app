import { For, type Component } from 'solid-js';

import Badge from '@/components/atoms/Badge';
import { t } from '@/i18n';
import { reveal } from '@/lib/motion';

const HowItWorks: Component = () => {
  const steps = () => [
    { title: t('landing.how1Title'), body: t('landing.how1Body') },
    { title: t('landing.how2Title'), body: t('landing.how2Body') },
    { title: t('landing.how3Title'), body: t('landing.how3Body') },
  ];
  return (
    <section class="border-y border-border bg-surface">
      <div class="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <Badge>{t('landing.howEyebrow')}</Badge>
        <h2 class="mt-4 font-display text-[clamp(2rem,6vw,4rem)] leading-none font-extrabold tracking-[-0.03em]">{t('landing.howTitle')}</h2>
        <ol class="mt-12 grid gap-10 md:grid-cols-3">
          <For each={steps()}>
            {(s, i) => (
              <li ref={reveal} style={{ '--delay': `${i() * 120}ms` }} class="reveal">
                <span class="tabular block font-display text-7xl leading-none font-extrabold text-transparent [-webkit-text-stroke:2px_var(--text)]" aria-hidden="true">
                  0{i() + 1}
                </span>
                <h3 class="mt-4 font-display text-xl font-bold">{s.title}</h3>
                <p class="mt-2 text-muted">{s.body}</p>
              </li>
            )}
          </For>
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
