import type { Component } from 'solid-js';
import { A } from '@solidjs/router';
import { ArrowRight } from 'lucide-solid';

import { buttonClass } from '@/components/atoms/Button';
import RhythmLines from '@/components/atoms/RhythmLines';
import { t } from '@/i18n';
import { reveal } from '@/lib/motion';

const CallToAction: Component = () => (
  <section class="mx-auto max-w-6xl px-4 py-20 sm:px-6">
    <div ref={reveal} class="reveal relative overflow-hidden rounded-xl bg-forest px-6 py-14 text-ivory sm:px-12 lg:py-20">
      <RhythmLines class="absolute -right-16 -bottom-16 size-80 text-lime/30" stroke={8} />
      <h2 class="relative max-w-2xl font-display text-[clamp(2.25rem,7vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">
        {t('landing.ctaTitle')}
      </h2>
      <p class="relative mt-4 max-w-lg text-ivory/80">{t('landing.ctaBody')}</p>
      <A href="/app" class={buttonClass('pop', 'relative mt-8 border-ink px-6 text-base shadow-[4px_4px_0_0_#f7f6ef]')}>
        {t('common.openApp')}
        <ArrowRight size={18} aria-hidden="true" />
      </A>
    </div>
  </section>
);

export default CallToAction;
