import type { Component } from 'solid-js';

import { t } from '@/i18n';

const Footer: Component = () => (
  <footer class="border-t border-border px-4 py-6 text-center text-sm text-muted">
    {t('common.copyright')}
  </footer>
);

export default Footer;
