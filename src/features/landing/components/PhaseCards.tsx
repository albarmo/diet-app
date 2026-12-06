import { For, type Component } from 'solid-js';

import Badge from '@/components/atoms/Badge';
import { t, tk } from '@/i18n';
import { phaseStartWeek } from '@/lib/calc';
import { num } from '@/lib/format';
import { reveal } from '@/lib/motion';
import type { Settings } from '@/services/schema';

// Clean sport cards: white, deep sky, navy. Scarlet stays reserved for actions and highlights.
const STYLES = ['border border-border bg-surface', 'bg-sky-deep text-white', 'bg-navy text-white'];

const PhaseCards: Component<{ settings: Settings }> = (props) => (
  <section class="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
    <div class="grid gap-6 md:grid-cols-3">
      <For each={props.settings.phases}>
        {(p, i) => (
          <article
            ref={reveal}
            style={{ '--delay': `${i() * 120}ms` }}
            class={`reveal flex flex-col rounded-xl p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${STYLES[i() % 3]}`}
          >
            <img src={`/brand/illus-phase-${Math.min(i() + 1, 3)}.svg`} alt="" aria-hidden="true" class="mb-4 h-28 w-auto self-start" loading="lazy" />
            <Badge tone="outline">{t('common.phase', { n: i() + 1 })}</Badge>
            <h3 class="mt-3 font-display text-4xl leading-none">{i() < 3 ? tk(`landing.phase${i() + 1}Title`) : ''}</h3>
            <p class="mt-2 text-sm font-medium">{t('landing.phaseWeeks', { from: phaseStartWeek(props.settings, i()) + 1, to: p.endWeek })}</p>
            <p class="tabular mt-5 font-display text-6xl leading-none">
              → {num(p.endKg)}
              <span class="font-sans text-xl font-bold normal-case"> kg</span>
            </p>
            <p class="tabular mt-1 text-sm font-semibold">
              {num(p.kcal)} {t('landing.perDay')} · {num(props.settings.proteinG)} {t('landing.protein')}
            </p>
            <p class="mt-4 text-sm">{i() < 3 ? tk(`landing.phase${i() + 1}Body`) : ''}</p>
          </article>
        )}
      </For>
    </div>
    <div ref={reveal} class="reveal mt-10 flex flex-col gap-1 rounded-xl border border-dashed border-control p-6 sm:flex-row sm:items-center sm:gap-6">
      <p class="font-display text-2xl leading-none">{t('landing.afterTitle')}</p>
      <p class="text-muted">{t('landing.afterBody')}</p>
      <p class="text-sm text-muted sm:ml-auto">{t('landing.dietBreak')}</p>
    </div>
  </section>
);

export default PhaseCards;
