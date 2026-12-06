import { onCleanup, onMount } from 'solid-js';
import { QueryClientProvider } from '@tanstack/solid-query';

import { startLenis } from '@/lib/motion';
import AppRoutes from '@/routes';
import { queryClient } from '@/services/queries';

export default function App() {
  onMount(() => onCleanup(startLenis()));
  return (
    <QueryClientProvider client={queryClient}>
      <AppRoutes />
    </QueryClientProvider>
  );
}
