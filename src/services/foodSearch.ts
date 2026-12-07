import { useQuery } from '@tanstack/solid-query';

import type { FoundFood } from '../../api/foods';

/** Searches FatSecret through our own endpoint (api/foods.ts). Results are never saved: FatSecret's terms don't allow it. */
export const useFoodSearch = (q: () => string) =>
  useQuery(() => ({
    queryKey: ['foodSearch', q()],
    enabled: !!q(),
    queryFn: async ({ signal }): Promise<FoundFood[]> => {
      const res = await fetch(`/api/foods?${new URLSearchParams({ q: q() })}`, { signal });
      if (!res.ok) throw new Error(`food search failed (${res.status})`);
      return res.json();
    },
  }));
