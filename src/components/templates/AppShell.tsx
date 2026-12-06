import { Show, type Component } from 'solid-js';
import { A, type RouteSectionProps } from '@solidjs/router';
import { ChevronRight } from 'lucide-solid';

import Button, { buttonClass } from '@/components/atoms/Button';
import AppNav from '@/components/organisms/AppNav';
import { askConfirm } from '@/components/organisms/ConfirmDialog';
import { Toaster } from '@/components/organisms/Toast';
import TopBar from '@/components/organisms/TopBar';
import { t } from '@/i18n';
import { clock } from '@/lib/geo';
import { useSettings } from '@/services/queries';
import * as recorder from '@/store/recording';

// Desktop: white frame holding a grouped sidebar and a tinted content panel (cards sit on the panel).
const AppShell: Component<RouteSectionProps> = (props) => {
  // Every read goes through the same document, so a settings error means storage is unreadable.
  const settings = useSettings();
  return (
    <div class="min-h-dvh lg:flex lg:gap-2 lg:bg-surface lg:p-2">
      <AppNav />
      <div class="min-w-0 lg:flex lg:flex-1 lg:flex-col">
        <TopBar />
        <main class="px-4 pt-6 pb-[calc(120px+env(safe-area-inset-bottom))] sm:px-5 md:px-6 lg:flex-1 lg:rounded-xl lg:bg-surface-muted lg:px-8 lg:py-8">
          <div class="mx-auto max-w-[1200px]">
            <Show when={settings.isError}>
              <p role="alert" class="mb-6 rounded-md border border-danger px-4 py-3 text-sm font-medium text-danger">{t('common.storageError')}</p>
            </Show>
            {/* A recording keeps going while the user looks at other pages. */}
            <Show when={recorder.isActive()}>
              <A
                href="/app/workout/record"
                class="sticky top-2 z-30 mb-4 flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white shadow-md transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <span class="size-2 rounded-full bg-lime motion-safe:animate-pulse" aria-hidden="true" />
                <span class="tabular">
                  {t(recorder.rec().phase === 'paused' ? 'common.recordingPaused' : 'common.recording', { time: clock(recorder.movingS()) })}
                </span>
                <ChevronRight size={18} class="ml-auto" aria-hidden="true" />
              </A>
            </Show>
            <Show when={recorder.draft()}>
              <div role="alert" class="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-surface p-4 ring-1 ring-border">
                <p class="min-w-48 flex-1 text-sm font-medium">{t('common.draftFound')}</p>
                <div class="ml-auto flex gap-2">
                  <Button variant="ghost" class="min-h-10 text-danger!" onClick={async () => (await askConfirm({ message: t('workout.confirmDiscard'), confirmLabel: t('workout.discard'), danger: true })) && recorder.reset()}>
                    {t('common.draftDiscard')}
                  </Button>
                  <A href="/app/workout/record" class={buttonClass('primary', 'min-h-10')}>
                    {t('common.draftResume')}
                  </A>
                </div>
              </div>
            </Show>
            {props.children}
            <p class="mt-12 text-xs text-muted">{t('common.disclaimer')}</p>
          </div>
        </main>
      </div>
      <Toaster />
    </div>
  );
};

export default AppShell;
