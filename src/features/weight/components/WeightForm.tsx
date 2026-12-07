import { createSignal, createUniqueId, Show, type Component } from 'solid-js';
import { CalendarDays, Minus, Plus } from 'lucide-solid';

import Button from '@/components/atoms/Button';
import IconButton from '@/components/atoms/IconButton';
import { showToast } from '@/components/organisms/Toast';
import { t, tk } from '@/i18n';
import { weighIns } from '@/lib/calc';
import { addDays, today } from '@/lib/dates';
import { formatDate, num, signed } from '@/lib/format';
import { useSaveEntry } from '@/services/queries';
import type { WeightEntry } from '@/services/schema';
import { WEIGHT_MAX, WEIGHT_MIN, weightForm } from '../schema';
import WeightRuler from './WeightRuler';

// A difference this big from the previous weigh-in is more often a typo (89 for 98), so saving asks once.
const ASK_FROM_KG = 5;
const round1 = (n: number) => Math.round(n * 10) / 10;
const shortDate = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short' });

type Props = { entry?: WeightEntry; weights: WeightEntry[]; startKg?: number; onDone: () => void };

/** Starts from the last known weight, so most weigh-ins are a small nudge. One weigh-in per day: logging a day again updates it. */
const WeightForm: Component<Props> = (props) => {
  const save = useSaveEntry('weights');
  const id = createUniqueId();
  const [date, setDate] = createSignal(props.entry?.date ?? today());
  const [typed, setTyped] = createSignal<string>(); // undefined until the user changes the number
  const [checked, setChecked] = createSignal(false); // show errors only after leaving the field or saving
  const [asking, setAsking] = createSignal(false);

  const found = () => weighIns(props.weights, date());
  const current = () => props.entry ?? found().same;
  const text = () => {
    const kg = current()?.kg ?? found().prev?.kg ?? props.startKg;
    return typed() ?? (kg === undefined ? '' : num(kg, 1));
  };
  const parsed = () => weightForm.safeParse({ kg: text() });
  const kg = () => {
    const p = parsed();
    return p.success ? round1(p.data.kg) : undefined;
  };
  const error = () => (checked() ? parsed().error?.issues[0].message : undefined);
  const diff = () => {
    const prev = found().prev;
    const now = kg();
    return prev && now !== undefined ? { kg: round1(now - prev.kg), prev } : undefined;
  };

  const change = (value: string) => {
    setTyped(value);
    setChecked(false);
    setAsking(false);
  };
  const set = (value: number) => change(num(Math.min(WEIGHT_MAX, Math.max(WEIGHT_MIN, round1(value))), 1));
  const pick = (iso: string) => {
    if (!iso || iso > today()) return;
    setDate(iso);
    setAsking(false);
  };

  const submit = async () => {
    const value = kg();
    setChecked(true);
    if (value === undefined || save.isPending) return;
    if (!asking() && Math.abs(diff()?.kg ?? 0) >= ASK_FROM_KG) return setAsking(true);
    try {
      await save.mutateAsync({ id: current()?.id, date: date(), kg: value, waistCm: current()?.waistCm });
      showToast(t('common.saved'));
      props.onDone();
    } catch {
      showToast(t('common.saveFailed'), 'error');
    }
  };

  const message = () => {
    const e = error();
    if (e) return tk(e);
    const d = diff();
    if (!d) return '';
    if (asking()) return t('weight.askBig', { diff: num(Math.abs(d.kg), 1), date: shortDate(d.prev.date) });
    return d.kg ? t('weight.diffFrom', { diff: signed(d.kg), date: shortDate(d.prev.date), kg: num(d.prev.kg, 1) }) : t('weight.sameAs', { date: shortDate(d.prev.date) });
  };

  const isOther = () => date() < addDays(today(), -1);
  const chip = (on: boolean) =>
    `inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition duration-150 ease-out active:scale-[0.97] ${on ? 'bg-foreground text-background' : 'bg-surface-muted text-foreground'}`;

  return (
    <form
      novalidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <Show when={!props.entry} fallback={<p class="text-center font-semibold text-muted">{formatDate(date())}</p>}>
        <div class="flex justify-center gap-2" role="group" aria-label={t('common.date')}>
          <button type="button" class={chip(date() === today())} aria-pressed={date() === today()} onClick={() => pick(today())}>
            {t('common.today')}
          </button>
          <button type="button" class={chip(date() === addDays(today(), -1))} aria-pressed={date() === addDays(today(), -1)} onClick={() => pick(addDays(today(), -1))}>
            {t('weight.yesterday')}
          </button>
          {/* A native date input in disguise, as in WeekStrip. */}
          <label class={`relative focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${chip(isOther())}`}>
            <CalendarDays size={18} aria-hidden="true" />
            <Show when={isOther()}>{shortDate(date())}</Show>
            <span class="sr-only">{t('weight.otherDate')}</span>
            <input
              type="date"
              max={today()}
              value={date()}
              onClick={(e) => e.currentTarget.showPicker?.()}
              onChange={(e) => pick(e.currentTarget.value)}
              class="absolute inset-0 w-full cursor-pointer text-base opacity-0"
            />
          </label>
        </div>
      </Show>

      <div class="mx-auto mt-5 flex max-w-xs items-center justify-between">
        <IconButton label={t('weight.minus')} class="size-13! bg-surface-muted" onClick={() => set((kg() ?? props.startKg ?? WEIGHT_MIN) - 0.1)}>
          <Minus size={22} />
        </IconButton>
        <div class="text-center">
          <label for={id} class="sr-only">{t('weight.kg')}</label>
          <input
            id={id}
            inputmode="decimal"
            autocomplete="off"
            enterkeyhint="done"
            value={text()}
            aria-invalid={error() ? true : undefined}
            aria-describedby={`${id}-msg`}
            onFocus={(e) => e.currentTarget.select()}
            onInput={(e) => change(e.currentTarget.value)}
            onBlur={() => {
              const value = kg();
              setChecked(true);
              if (typed() !== undefined && value !== undefined) setTyped(num(value, 1));
            }}
            class="tabular block w-44 rounded-xl bg-transparent text-center font-display text-7xl leading-none"
          />
          <span class="text-sm font-semibold text-muted" aria-hidden="true">kg</span>
        </div>
        <IconButton label={t('weight.plus')} class="size-13! bg-surface-muted" onClick={() => set((kg() ?? props.startKg ?? WEIGHT_MIN) + 0.1)}>
          <Plus size={22} />
        </IconButton>
      </div>

      {/* Two lines are always reserved, so the ruler never moves under the finger. */}
      <div id={`${id}-msg`} aria-live="polite" class="tabular mt-3 min-h-10 text-center text-sm leading-5">
        <p class={error() ? 'font-medium text-danger' : asking() ? 'font-semibold' : 'text-muted'}>{message()}</p>
        <Show when={!props.entry && !save.isPending && found().same} keyed>
          {(same) => <p class="text-muted">{t('weight.replaces', { kg: num(same.kg, 1) })}</p>}
        </Show>
      </div>

      <div class="-mx-5 mt-3">
        <WeightRuler value={kg()} onChange={set} />
      </div>

      <Button type="submit" class="tabular mt-4 min-h-13 w-full rounded-full!" disabled={save.isPending}>
        {save.isPending ? t('common.saving') : kg() === undefined ? t('common.save') : t(asking() ? 'weight.saveSure' : 'weight.saveKg', { kg: num(kg()!, 1) })}
      </Button>
    </form>
  );
};

export default WeightForm;
