import { onMount, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { ArrowUpRight } from 'lucide-solid';

import Badge from '@/components/atoms/Badge';
import { buttonClass } from '@/components/atoms/Button';
import { t } from '@/i18n';
import { goalKg, lastWeek } from '@/lib/calc';
import { num } from '@/lib/format';
import { scrollProgress } from '@/lib/motion';
import type { Settings } from '@/services/schema';

// Missing generated assets (docs/ASSETS.md) fall back to the sky colour + CSS clouds.
const dropOnError = (e: Event) => (e.currentTarget as HTMLElement).remove();

const Hero: Component<{ settings: Settings }> = (props) => {
  let section!: HTMLElement;
  // --p (0..1) drives the parallax as the hero scrolls away: sky drifts down, athlete rises.
  onMount(() => scrollProgress(section, (p) => section.style.setProperty('--p', p.toFixed(3))));

  const stats = () => [
    { value: String(lastWeek(props.settings)), label: t('landing.statWeeks') },
    { value: String(props.settings.phases.length), label: t('landing.statPhases') },
    { value: `${num(props.settings.startKg)} → ${num(goalKg(props.settings))} kg`, label: t('landing.statGoal') },
  ];

  return (
    <section ref={section} class="relative isolate overflow-hidden bg-sky text-white">
      <div aria-hidden="true" class="clouds absolute inset-0 -z-10" />
      <img
        src="/brand/hero-sky.jpg"
        alt=""
        aria-hidden="true"
        onError={dropOnError}
        class="absolute inset-0 -z-10 size-full scale-110 object-cover"
        style={{ translate: '0 calc(var(--p, 0) * 80px)' }}
      />

      <div class="relative mx-auto min-h-[calc(100dvh-60px)] max-w-6xl px-4 pt-10 pb-12 sm:px-6 lg:pt-14">
        <Badge tone="accent">{t('landing.eyebrow')}</Badge>
        <h1 class="mt-4 font-display text-[clamp(5.5rem,24vw,15rem)] leading-[0.82]">
          <span class="block">{t('landing.title')}</span>
          <span class="block">
            {t('landing.titleAccent')}
            <span class="text-scarlet">.</span>
          </span>
        </h1>

        {/* The cutout overlaps the headline, like a cover shot; text below stays above it. */}
        <img
          src="/brand/hero-athlete.png"
          alt={t('landing.heroArt')}
          onError={dropOnError}
          class="pointer-events-none absolute right-[-12%] bottom-0 z-10 h-[62%] w-auto max-w-none object-contain sm:right-0 lg:right-[2%] lg:h-[88%]"
          style={{ translate: '0 calc(var(--p, 0) * -60px)' }}
        />

        <div class="relative z-20 mt-8 max-w-md">
          <span aria-hidden="true" class="block h-1 w-14 bg-scarlet" />
          <p class="mt-4 text-xl leading-snug font-bold sm:text-2xl">{t('landing.subline')}</p>
          <div class="mt-6 flex flex-wrap gap-3">
            <A href="/app" class={buttonClass('primary', 'px-6')}>
              {t('common.openApp')}
              <ArrowUpRight size={18} aria-hidden="true" />
            </A>
            <a href="#program" class={buttonClass('light', 'px-6')}>{t('landing.ctaProgram')}</a>
          </div>
        </div>

        <dl class="relative z-20 mt-10 flex flex-wrap gap-2">
          {stats().map((s) => (
            <div class="flex items-baseline gap-2 rounded-md bg-white px-4 py-2 text-navy">
              <dt class="sr-only">{s.label}</dt>
              <dd class="tabular font-display text-2xl leading-none">{s.value}</dd>
              <dd class="text-sm font-medium text-slate-600" aria-hidden="true">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Hero;
