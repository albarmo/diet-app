import { useNavigate } from '@solidjs/router';

import Button from '@/components/atoms/Button';
import { t } from '@/i18n';
import { auth } from '@/store/auth';

// Placeholder protected page: replace with a real feature (src/features/dashboard).
const DashboardPage = () => {
  const navigate = useNavigate();
  const logout = () => {
    auth.logout();
    navigate('/login');
  };

  return (
    <section class="mx-auto max-w-5xl px-4 py-16">
      <h1 class="text-3xl font-bold">{t('common.dashboard')}</h1>
      <Button variant="ghost" class="mt-6" onClick={logout}>{t('common.logout')}</Button>
    </section>
  );
};

export default DashboardPage;
