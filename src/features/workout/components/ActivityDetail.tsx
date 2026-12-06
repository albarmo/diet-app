import { For, Show, type Component } from 'solid-js';
import { A, useNavigate, useParams } from '@solidjs/router';
import { ChevronLeft, Trash2 } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import { askConfirm } from '@/components/organisms/ConfirmDialog';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { formatDate, formatTime, num } from '@/lib/format';
import { clock, decodeRoute, pace } from '@/lib/geo';
import { useDeleteEntry, useEntries } from '@/services/queries';
import RouteMap from './RouteMap';

/** One recorded activity: route on the map, totals, and per-km splits. */
const ActivityDetail: Component = () => {
  const params = useParams();
  const navigate = useNavigate();
  const workouts = useEntries('workouts');
  const remove = useDeleteEntry('workouts');
  const entry = () => workouts.data?.find((w) => w.id === params.id && w.track);

  const del = async (id: string) => {
    if (!(await askConfirm({ message: t('workout.confirmDeleteActivity'), confirmLabel: t('common.delete'), danger: true }))) return;
    remove.mutateAsync(id).then(
      () => {
        showToast(t('workout.deleted'));
        navigate('/app/workout', { replace: true });
      },
      () => showToast(t('common.saveFailed'), 'error'),
    );
  };

  return (
    <>
      <A href="/app/workout" class="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-semibold text-muted hover:text-foreground">
        <ChevronLeft size={18} aria-hidden="true" />
        {t('workout.back')}
      </A>
      <Show when={entry()} fallback={<Show when={workouts.isSuccess}><p class="text-muted">{t('workout.notFound')}</p></Show>}>
        {(w) => {
          const track = () => w().track!;
          const fastest = () => Math.min(...track().splitsS);
          return (
            <>
              <header class="mb-4">
                <p class="text-sm font-semibold text-muted">
                  {formatDate(w().date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} ·{' '}
                  {formatTime(track().startedAt)}
                </p>
                <h1 class="mt-1 font-display text-4xl leading-none">{tk(`common.kinds.${w().kind}`)}</h1>
              </header>

              <div class="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
                <RouteMap class="h-72 rounded-2xl ring-1 ring-border lg:h-[480px]" segments={decodeRoute(track().route)} />

                <div class="grid gap-4">
                  <dl class="grid grid-cols-3 gap-2 rounded-2xl bg-surface p-4 text-center ring-1 ring-border">
                    <div>
                      <dt class="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">{t('workout.distance')}</dt>
                      <dd class="tabular mt-1 font-display text-2xl leading-none">
                        {num(track().distanceM / 1000, 2)}
                        <span class="ml-0.5 font-sans text-xs font-semibold text-muted">{t('workout.km')}</span>
                      </dd>
                    </div>
                    <div>
                      <dt class="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">{t('workout.time')}</dt>
                      <dd class="tabular mt-1 font-display text-2xl leading-none">{clock(track().movingS)}</dd>
                    </div>
                    <div>
                      <dt class="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">{t('workout.pace')}</dt>
                      <dd class="tabular mt-1 font-display text-2xl leading-none">
                        {pace(track().movingS, track().distanceM)}
                        <span class="ml-0.5 font-sans text-xs font-semibold text-muted">{t('workout.perKm')}</span>
                      </dd>
                    </div>
                  </dl>

                  <section>
                    <h2 class="mb-2 px-1 font-display text-xl leading-none">{t('workout.splits')}</h2>
                    <Show when={track().splitsS.length} fallback={<p class="rounded-2xl bg-surface p-4 text-sm text-muted ring-1 ring-border">{t('workout.noSplits')}</p>}>
                      <ol class="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
                        <For each={track().splitsS}>
                          {(s, i) => (
                            <li class="flex min-h-11 items-center gap-3 px-4 py-2 text-sm">
                              <span class="w-12 shrink-0 font-semibold">{t('workout.splitKm', { n: i() + 1 })}</span>
                              {/* Faster splits get longer bars, as in most running apps. */}
                              <span class="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
                                <span class="block h-full rounded-full bg-chart-actual" style={{ width: `${(fastest() / s) * 100}%` }} />
                              </span>
                              <span class="tabular w-14 shrink-0 text-right font-semibold">{clock(s)}</span>
                            </li>
                          )}
                        </For>
                      </ol>
                    </Show>
                  </section>

                  <Button variant="ghost" class="justify-self-start text-danger!" disabled={remove.isPending} onClick={() => del(w().id)}>
                    <Trash2 size={18} aria-hidden="true" />
                    {t('workout.deleteActivity')}
                  </Button>
                </div>
              </div>
            </>
          );
        }}
      </Show>
    </>
  );
};

export default ActivityDetail;
