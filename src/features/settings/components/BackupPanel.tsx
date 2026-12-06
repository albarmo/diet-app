import { createSignal, onMount, Show, type Component } from 'solid-js';
import { Download, Upload } from 'lucide-solid';

import Button, { buttonClass } from '@/components/atoms/Button';
import { showToast } from '@/components/organisms/Toast';
import { t } from '@/i18n';
import { today } from '@/lib/dates';
import { useEntries, useRestore } from '@/services/queries';
import type { AppData } from '@/services/schema';
import { parseBackup, storage, StorageError } from '@/services/storage';

const BackupPanel: Component = () => {
  const restore = useRestore();
  const weights = useEntries('weights');
  const foods = useEntries('foods');
  const workouts = useEntries('workouts');
  const fasts = useEntries('fasts');
  const [pending, setPending] = createSignal<AppData | null>(null);
  const [error, setError] = createSignal<string | null>(null);
  const [persisted, setPersisted] = createSignal<boolean | null>(null);

  onMount(async () => setPersisted(await storage.persisted()));

  const exportBackup = () => {
    try {
      const url = URL.createObjectURL(new Blob([storage.exportJson()], { type: 'application/json' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `ritme-backup-${today()}.json` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(t('settings.exported'));
    } catch {
      showToast(t('common.storageError'), 'error');
    }
  };

  const pick = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setError(null);
    setPending(null);
    try {
      setPending(parseBackup(await file.text()));
    } catch (e) {
      setError(e instanceof StorageError && e.message === 'invalid-json' ? t('settings.invalidJson') : t('settings.invalidBackup'));
    }
  };

  const confirmRestore = async () => {
    const data = pending();
    if (!data) return;
    try {
      await restore.mutateAsync(data);
      setPending(null);
      showToast(t('settings.restored'));
    } catch {
      showToast(t('common.saveFailed'), 'error');
    }
  };

  return (
    <div class="flex flex-col gap-4">
      <div class="grid gap-2">
        <Button class="min-h-12 w-full rounded-full!" onClick={exportBackup}>
          <Download size={18} aria-hidden="true" />
          {t('settings.export')}
        </Button>
        <label class={buttonClass('secondary', 'min-h-12 w-full cursor-pointer rounded-full! focus-within:outline-2 focus-within:outline-focus')}>
          <Upload size={18} aria-hidden="true" />
          {t('settings.import')}
          <input type="file" accept="application/json,.json" class="sr-only" onChange={(e) => pick(e.currentTarget)} />
        </label>
      </div>

      <Show when={error()}>
        <p role="alert" class="text-sm font-medium text-danger">{error()}</p>
      </Show>

      <Show when={pending()} keyed>
        {(data) => (
          <div class="rounded-md border border-warning p-4" role="alertdialog" aria-label={t('settings.import')}>
            <p class="text-sm">
              {t('settings.importPreview', {
                w: data.weights.length,
                f: data.foods.length,
                x: data.workouts.length,
                q: data.fasts.length,
                cw: weights.data?.length ?? 0,
                cf: foods.data?.length ?? 0,
                cx: workouts.data?.length ?? 0,
                cq: fasts.data?.length ?? 0,
              })}
            </p>
            <div class="mt-3 flex gap-2">
              <Button variant="danger" onClick={confirmRestore} disabled={restore.isPending}>{t('settings.restore')}</Button>
              <Button variant="ghost" onClick={() => setPending(null)}>{t('common.cancel')}</Button>
            </div>
          </div>
        )}
      </Show>

      <div class="flex flex-wrap items-center gap-3 rounded-md bg-surface-muted px-4 py-3 text-sm">
        <span>
          {persisted() === null ? t('settings.persistUnknown') : persisted() ? t('settings.persistOn') : t('settings.persistOff')}
        </span>
        <Show when={persisted() === false}>
          <button
            type="button"
            class="min-h-11 font-semibold underline underline-offset-4"
            onClick={async () => setPersisted(await storage.persist())}
          >
            {t('settings.persistAsk')}
          </button>
        </Show>
      </div>
    </div>
  );
};

export default BackupPanel;
