import { createSignal, For, onCleanup, Show, type Component } from 'solid-js';
import { A } from '@solidjs/router';
import { ChevronRight, CircleCheck, Hourglass, Timer, Trash2, Utensils } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import Ring from '@/components/atoms/Ring';
import { showToast } from '@/components/organisms/Toast';
import { t } from '@/i18n';
import { today } from '@/lib/dates';
import { fastHours, fastingHours, fastStreak, windowState } from '@/lib/fasting';
import { formatDate, formatTime } from '@/lib/format';
import { useDeleteEntry, useEntries, useSaveEntry } from '@/services/queries';
import type { FastEntry, Settings } from '@/services/schema';

const hm = (hours: number) => {
  const min = Math.max(0, Math.floor(hours * 60));
  return t('common.hm', { h: Math.floor(min / 60), m: min % 60 });
};

/**
 * Time-restricted eating: where today is in the eating window, plus start/end of a logged fast and its history.
 * When the window is off it is only a link to set one up.
 */
const FastingCard: Component<{ settings: Settings }> = (props) => {
  const fasts = useEntries('fasts');
  const save = useSaveEntry('fasts');
  const remove = useDeleteEntry('fasts');
  const [now, setNow] = createSignal(new Date());
  const tick = setInterval(() => setNow(new Date()), 30_000);
  onCleanup(() => clearInterval(tick));

  const store = (entry: Omit<FastEntry, 'id'> & { id?: string }) =>
    save.mutateAsync(entry).then(
      () => showToast(t('common.saved')),
      () => showToast(t('common.saveFailed'), 'error'),
    );

  return (
    <Show
      when={props.settings.fasting.method !== 'off' && { ...props.settings.fasting, method: props.settings.fasting.method as '16:8' | '14:10' }}
      keyed
      fallback={
        <A
          href="/app/settings/fasting"
          class="flex min-h-14 items-center gap-3 rounded-2xl bg-surface px-4 ring-1 ring-border transition-colors duration-150 hover:bg-surface-muted/60 active:bg-surface-muted"
        >
          <Timer size={20} class="shrink-0 text-muted" aria-hidden="true" />
          <span class="min-w-0 flex-1 font-medium">{t('common.fastingSetup')}</span>
          <ChevronRight size={18} class="shrink-0 text-muted" aria-hidden="true" />
        </A>
      }
    >
      {(f) => {
        const target = fastingHours(f.method);
        const state = () => windowState(f, now());
        const open = () => (fasts.data ?? []).find((x) => !x.endedAt);
        const done = () => (fasts.data ?? []).filter((x) => x.endedAt).slice(-7).reverse();
        const streak = () => fastStreak(fasts.data ?? [], target, today());
        const ring = () => {
          const o = open();
          return Math.min(1, o ? fastHours(o, now()) / target : state().progress);
        };

        return (
          <section aria-labelledby="fasting-title" class="rounded-2xl bg-surface p-4 ring-1 ring-border">
            <div class="flex items-center gap-4">
              <Ring value={ring()} class="size-16">
                <Show when={state().eating} fallback={<Hourglass size={22} class="text-chart-actual" aria-hidden="true" />}>
                  <Utensils size={22} class="text-chart-actual" aria-hidden="true" />
                </Show>
              </Ring>
              <div class="min-w-0 flex-1">
                <p id="fasting-title" class="text-xs font-semibold tracking-wide text-muted uppercase">
                  {state().eating ? t('common.fastingEating', { method: f.method }) : t('common.fastingFasting', { method: f.method })}
                </p>
                <p class="tabular text-lg leading-tight font-semibold">
                  {state().eating
                    ? t('common.closesAt', { time: formatTime(state().until.toISOString()) })
                    : t('common.opensIn', { left: hm((state().until.getTime() - now().getTime()) / 3_600_000) })}
                </p>
                <p class="tabular mt-0.5 text-sm text-muted">
                  <Show
                    when={open()}
                    fallback={
                      <>
                        {done()[0] ? t('common.fastLast', { dur: hm(fastHours(done()[0], now())) }) : t('common.fastNone')}
                        <Show when={streak() > 0}> · {t('common.fastStreak', { n: streak() })}</Show>
                      </>
                    }
                  >
                    {/* The fragment keeps the text reactive: a bare string from this callback is computed only once. */}
                    {(o) => <>{t('common.fastRunning', { done: hm(fastHours(o(), now())), target })}</>}
                  </Show>
                </p>
              </div>
            </div>

            <Show
              when={open()}
              fallback={
                <Button class="mt-4 min-h-12 w-full rounded-full!" disabled={save.isPending} onClick={() => store({ date: today(), startedAt: new Date().toISOString() })}>
                  {t('common.fastStart')}
                </Button>
              }
            >
              {(o) => (
                <Button variant="secondary" class="mt-4 min-h-12 w-full rounded-full!" disabled={save.isPending} onClick={() => store({ ...o(), endedAt: new Date().toISOString() })}>
                  {t('common.fastStop')}
                </Button>
              )}
            </Show>

            <Show when={done().length}>
              <details class="group mt-3">
                <summary class="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-medium text-muted">
                  {t('common.fastHistory')}
                  <ChevronRight size={16} class="transition-transform duration-150 group-open:rotate-90" aria-hidden="true" />
                </summary>
                <ul class="divide-y divide-border text-sm">
                  <For each={done()}>
                    {(x) => (
                      <li class="flex min-h-10 items-center gap-2">
                        <span class="flex-1">{formatDate(x.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                        <span class="tabular font-semibold">{hm(fastHours(x, now()))}</span>
                        <Show when={fastHours(x, now()) >= target} fallback={<span class="size-4" />}>
                          <CircleCheck size={16} class="text-chart-actual" aria-label={t('common.fastReached')} />
                        </Show>
                        <button
                          type="button"
                          aria-label={t('common.delete')}
                          title={t('common.delete')}
                          disabled={remove.isPending}
                          onClick={() => remove.mutateAsync(x.id).then(() => showToast(t('common.deleted')), () => showToast(t('common.saveFailed'), 'error'))}
                          class="-mr-3 grid size-11 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-surface-muted hover:text-foreground"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </li>
                    )}
                  </For>
                </ul>
              </details>
            </Show>
          </section>
        );
      }}
    </Show>
  );
};

export default FastingCard;
