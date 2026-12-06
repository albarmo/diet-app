import type { Component } from 'solid-js';
import { A } from '@solidjs/router';
import { ArrowUpRight } from 'lucide-solid';

import { buttonClass } from '@/components/atoms/Button';
import { t } from '@/i18n';
import { reveal } from '@/lib/motion';

const CallToAction: Component = () => (
  <section class="mx-auto max-w-6xl px-4 py-20 sm:px-6">
    <div ref={reveal} class="reveal relative isolate overflow-hidden rounded-xl bg-sky-deep px-6 py-14 text-white sm:px-12 lg:py-20">
      <div aria-hidden="true" class="clouds absolute inset-0 -z-10 opacity-60" />
      <h2 class="max-w-3xl font-display text-[clamp(3rem,9vw,7rem)] leading-[0.88]">
        {t('landing.ctaTitle')}
      </h2>
      <p class="mt-4 max-w-lg text-lg font-semibold">{t('landing.ctaBody')}</p>
      <A href="/app" class={buttonClass('primary', 'mt-8 px-6')}>
        {t('common.openApp')}
        <ArrowUpRight size={18} aria-hidden="true" />
      </A>
    </div>
  </section>
);

export default CallToAction;
