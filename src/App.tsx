import { QueryClientProvider } from '@tanstack/solid-query';

import { ConfirmHost } from '@/components/organisms/ConfirmDialog';
import AppRoutes from '@/routes';
import { queryClient } from '@/services/queries';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRoutes />
      <ConfirmHost />
    </QueryClientProvider>
  );
}
