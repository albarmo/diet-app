import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/solid-query';

import type { AppData, EntryKind, Settings } from './schema';
import { storage, type NewEntry } from './storage';

// Data is local, so it never goes stale on its own; mutations invalidate what they change.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, retry: false, refetchOnWindowFocus: false } },
});

export const useEntries = <K extends EntryKind>(kind: K) =>
  useQuery(() => ({ queryKey: [kind], queryFn: () => storage.list(kind) }));

export const useSettings = () => useQuery(() => ({ queryKey: ['settings'], queryFn: storage.getSettings }));

export const useSaveEntry = <K extends EntryKind>(kind: K) => {
  const client = useQueryClient();
  return useMutation(() => ({
    mutationFn: (entry: NewEntry<K>) => storage.save(kind, entry),
    onSuccess: () => client.invalidateQueries({ queryKey: [kind] }),
  }));
};

export const useDeleteEntry = (kind: EntryKind) => {
  const client = useQueryClient();
  return useMutation(() => ({
    mutationFn: (id: string) => storage.remove(kind, id),
    onSuccess: () => client.invalidateQueries({ queryKey: [kind] }),
  }));
};

export const useSaveSettings = () => {
  const client = useQueryClient();
  return useMutation(() => ({
    mutationFn: (settings: Settings) => storage.saveSettings(settings),
    onSuccess: () => client.invalidateQueries({ queryKey: ['settings'] }),
  }));
};

export const useRestore = () => {
  const client = useQueryClient();
  return useMutation(() => ({
    mutationFn: (data: AppData) => storage.restore(data),
    onSuccess: () => client.invalidateQueries(),
  }));
};
