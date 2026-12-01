import type { Component } from 'solid-js';
import { A } from '@solidjs/router';

import { t } from '@/i18n';

const Hero: Component = () => (
  <section class="mx-auto max-w-3xl px-4 py-24 text-center">
    <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">{t('home.title')}</h1>
    <p class="mt-4 text-lg text-muted">{t('home.body')}</p>
    <A href="/dashboard" class="mt-8 inline-block rounded-card bg-accent px-5 py-2.5 font-medium text-accent-foreground">
      {t('home.cta')}
    </A>
  </section>
);

export default Hero;
