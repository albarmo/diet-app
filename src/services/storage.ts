import { dataSchema, DEFAULT_SETTINGS, type AppData, type EntryKind, type EntryOf, type Settings } from './schema';

// The only module that touches localStorage. Async so it can move to IndexedDB without touching callers.
const KEY = 'ritme:v1';
// An unfinished GPS recording, apart from the main document: saved every few seconds while recording.
const DRAFT_KEY = 'ritme:run-draft';

export class StorageError extends Error {}

let cache: AppData | null = null;

const empty = (): AppData => ({ version: 1, settings: structuredClone(DEFAULT_SETTINGS), weights: [], foods: [], workouts: [], fasts: [], picks: [] });

function read(): AppData {
  if (cache) return cache;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // Storage blocked (private mode, no window): run on defaults.
  }
  if (!raw) return (cache = empty());
  // Unreadable data is never overwritten: every write goes through read() first and throws too.
  try {
    return (cache = dataSchema.parse(JSON.parse(raw)));
  } catch {
    throw new StorageError('corrupt');
  }
}

function write(next: AppData) {
  const json = JSON.stringify(next);
  localStorage.setItem(KEY, json);
  // Re-parse so the cache holds plain data even when callers pass store proxies.
  cache = JSON.parse(json) as AppData;
}

const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

export type NewEntry<K extends EntryKind> = Omit<EntryOf<K>, 'id'> & { id?: string };

/** Parse and validate a backup file's text. Throws `StorageError('invalid-json' | 'invalid-backup')`. */
export function parseBackup(text: string): AppData {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new StorageError('invalid-json');
  }
  const parsed = dataSchema.safeParse(json);
  if (!parsed.success) throw new StorageError('invalid-backup');
  return parsed.data;
}

export const storage = {
  // Clones: solid-query keeps results in a store, which must never alias the cache.
  list: async <K extends EntryKind>(kind: K): Promise<AppData[K]> => structuredClone(read()[kind]),

  save: async <K extends EntryKind>(kind: K, entry: NewEntry<K>) => {
    const data = read();
    const id = entry.id ?? newId();
    const list = (data[kind] as EntryOf<K>[]).filter((e) => e.id !== id);
    const next = [...list, { ...entry, id } as EntryOf<K>].sort((a, b) => a.date.localeCompare(b.date));
    write({ ...data, [kind]: next });
  },

  remove: async (kind: EntryKind, id: string) => {
    const data = read();
    write({ ...data, [kind]: (data[kind] as { id: string }[]).filter((e) => e.id !== id) });
  },

  getSettings: async (): Promise<Settings> => structuredClone(read().settings),

  saveSettings: async (settings: Settings) => write({ ...read(), settings }),

  exportJson: () => JSON.stringify(read(), null, 2),

  restore: async (data: AppData) => write(data),

  // Best effort: a lost draft only loses an unfinished recording, never saved data.
  loadDraft: (): unknown => {
    try {
      return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null');
    } catch {
      return null;
    }
  },
  saveDraft: (draft: unknown) => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Full or blocked storage: keep recording in memory.
    }
  },
  clearDraft: () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Nothing to clear.
    }
  },

  /** Ask the browser not to evict our data. Returns null where the API is missing. */
  persist: async () => (navigator.storage?.persist ? navigator.storage.persist() : null),
  persisted: async () => (navigator.storage?.persisted ? navigator.storage.persisted() : null),
};
