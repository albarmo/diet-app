import { For, type Component } from 'solid-js';
import { useLocation } from '@solidjs/router';

import { locale, t } from '@/i18n';
import { localizedPath, type Locale } from '@/i18n/paths';

const LOCALES: Locale[] = ['en', 'id'];

// The locale is read once at startup, so switching needs a full page load. rel="external" stops the router
// from catching the click: in English its base is "/", so it would treat /id/... as its own (unknown) route.
const LanguageSwitch: Component = () => {
  const location = useLocation();
  return (
    <nav aria-label={t('common.language')} class="flex gap-1 text-sm uppercase">
      <For each={LOCALES}>
        {(code) => (
          <a
            href={localizedPath(location.pathname, code) + location.search + location.hash}
            hreflang={code}
            rel="external"
            aria-current={code === locale ? 'true' : undefined}
            class={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md font-bold ${code === locale ? 'bg-surface-muted text-foreground' : 'text-muted hover:text-foreground'}`}
          >
            {code}
          </a>
        )}
      </For>
    </nav>
  );
};

export default LanguageSwitch;
