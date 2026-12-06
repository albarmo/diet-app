import { onMount, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { ArrowRight } from 'lucide-solid';

import Badge from '@/components/atoms/Badge';
import { buttonClass } from '@/components/atoms/Button';
import RhythmLines from '@/components/atoms/RhythmLines';
import { t } from '@/i18n';
import { goalKg, lastWeek } from '@/lib/calc';
import { num } from '@/lib/format';
import { scrollProgress } from '@/lib/motion';
import type { Settings } from '@/services/schema';

const Hero: Component<{ settings: Settings }> = (props) => {
  let section!: HTMLElement;
  // --p (0..1) drives a light parallax as the hero scrolls away.
  onMount(() => scrollProgress(section, (p) => section.style.setProperty('--p', p.toFixed(3))));

  const stats = () => [
    { value: String(lastWeek(props.settings)), label: t('landing.statWeeks') },
    { value: String(props.settings.phases.length), label: t('landing.statPhases') },
    { value: `${num(props.settings.startKg)} → ${num(goalKg(props.settings))} kg`, label: t('landing.statGoal') },
  ];

  return (
    <section ref={section} class="relative mx-auto grid max-w-6xl gap-12 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:pt-20 lg:pb-28">
      <div class="relative z-10 min-w-0" style={{ translate: '0 calc(var(--p, 0) * -48px)' }}>
        <Badge tone="outline">{t('landing.eyebrow')}</Badge>
        <h1 class="mt-6 font-display text-[clamp(2.75rem,9vw,6.75rem)] leading-[0.95] font-extrabold tracking-[-0.04em]">
          <span class="block">{t('landing.title')}</span>
          <span class="mt-3 inline-block max-w-full -rotate-2 rounded-lg border-2 border-pop bg-lime px-3 pb-1 text-on-lime shadow-pop">
            {t('landing.titleAccent')}
          </span>
        </h1>
        <p class="mt-8 max-w-xl text-lg text-muted">
          {t('landing.lead', { start: num(props.settings.startKg), goal: num(goalKg(props.settings)) })}
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <A href="/app" class={buttonClass('pop', 'px-6 text-base')}>
            {t('common.openApp')}
            <ArrowRight size={18} aria-hidden="true" />
          </A>
          <a href="#program" class={buttonClass('secondary', 'px-6 text-base')}>{t('landing.ctaProgram')}</a>
        </div>
        <dl class="mt-10 flex flex-wrap gap-2">
          {stats().map((s) => (
            <div class="flex items-baseline gap-2 rounded-full border border-border bg-surface px-4 py-2">
              <dt class="sr-only">{s.label}</dt>
              <dd class="tabular font-display text-lg font-extrabold">{s.value}</dd>
              <dd class="text-sm text-muted" aria-hidden="true">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div class="relative mx-auto aspect-square w-full max-w-md" aria-hidden="true">
        <div class="absolute inset-[6%] rounded-[44%_56%_52%_48%/48%_44%_56%_52%] bg-surface-muted" />
        <RhythmLines draw stroke={9} class="absolute inset-0 size-full text-forest/80 dark:text-lime/70" />
        <img
          src="/brand/illus-hero.svg"
          alt=""
          class="absolute inset-[14%] size-[72%] object-contain"
          style={{ translate: '0 calc(var(--p, 0) * 64px)' }}
        />
        <span class="absolute top-[8%] left-0 rotate-[-8deg] rounded-full border-2 border-pop bg-surface px-4 py-2 font-display font-extrabold shadow-pop [animation:float_5s_ease-in-out_infinite]">
          &lt; 2 {t('common.min')}
        </span>
        <span class="absolute right-0 bottom-[10%] rotate-[6deg] rounded-full border-2 border-pop bg-forest px-4 py-2 font-display font-extrabold text-lime shadow-pop [animation:float_6s_ease-in-out_1s_infinite]">
          {num(goalKg(props.settings))} kg
        </span>
      </div>
    </section>
  );
};

export default Hero;
