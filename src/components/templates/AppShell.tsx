import { Show, type Component } from 'solid-js';
import type { RouteSectionProps } from '@solidjs/router';

import AppNav from '@/components/organisms/AppNav';
import { Toaster } from '@/components/organisms/Toast';
import { t } from '@/i18n';
import { useSettings } from '@/services/queries';

const AppShell: Component<RouteSectionProps> = (props) => {
  // Every read goes through the same document, so a settings error means storage is unreadable.
  const settings = useSettings();
  return (
    <div class="min-h-dvh lg:pl-60">
      <AppNav />
      <main class="mx-auto max-w-[1200px] px-4 pt-6 pb-[calc(96px+env(safe-area-inset-bottom))] sm:px-5 md:px-6 lg:px-8 lg:pt-10 lg:pb-12">
        <Show when={settings.isError}>
          <p role="alert" class="mb-6 rounded-md border border-danger px-4 py-3 text-sm font-medium text-danger">{t('common.storageError')}</p>
        </Show>
        {props.children}
      </main>
      <Toaster />
    </div>
  );
};

export default AppShell;
