import type { Component } from 'solid-js';

import Logo from '@/components/atoms/Logo';
import { t } from '@/i18n';

const Footer: Component = () => (
  <footer class="border-t border-border px-4 py-10 sm:px-6">
    <div class="mx-auto flex max-w-6xl flex-col gap-3 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
      <Logo class="text-foreground" />
      <p>{t('common.footer')}</p>
      <p>{t('common.disclaimer')}</p>
    </div>
  </footer>
);

export default Footer;
