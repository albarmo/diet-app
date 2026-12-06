import { Show, type Component } from 'solid-js';
import type { RouteSectionProps } from '@solidjs/router';

import AppNav from '@/components/organisms/AppNav';
import { Toaster } from '@/components/organisms/Toast';
import TopBar from '@/components/organisms/TopBar';
import { t } from '@/i18n';
import { useSettings } from '@/services/queries';

// Desktop: white frame holding a grouped sidebar and a tinted content panel (cards sit on the panel).
const AppShell: Component<RouteSectionProps> = (props) => {
  // Every read goes through the same document, so a settings error means storage is unreadable.
  const settings = useSettings();
  return (
    <div class="min-h-dvh lg:flex lg:gap-2 lg:bg-surface lg:p-2">
      <AppNav />
      <div class="min-w-0 lg:flex lg:flex-1 lg:flex-col">
        <TopBar />
        <main class="px-4 pt-6 pb-[calc(96px+env(safe-area-inset-bottom))] sm:px-5 md:px-6 lg:flex-1 lg:rounded-xl lg:bg-surface-muted lg:px-8 lg:py-8">
          <div class="mx-auto max-w-[1200px]">
            <Show when={settings.isError}>
              <p role="alert" class="mb-6 rounded-md border border-danger px-4 py-3 text-sm font-medium text-danger">{t('common.storageError')}</p>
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
