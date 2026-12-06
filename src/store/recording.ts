import { createMemo, createRoot, createSignal } from 'solid-js';

import { toISODate } from '@/lib/dates';
import { accept, encodeRoute, MAX_ACCURACY_M, summarize, thin, type Fix } from '@/lib/geo';
import type { WorkoutEntry } from '@/services/schema';
import { storage } from '@/services/storage';

/**
 * The GPS recorder. Module-level so a recording keeps going while the user moves between pages.
 * Only one recording exists at a time; it is mirrored to a draft so a reload or crash can resume it.
 */

export type RecordKind = 'walk' | 'run';
export type Phase = 'idle' | 'locating' | 'recording' | 'paused' | 'finished';

type Rec = {
  phase: Phase;
  kind: RecordKind;
  startedAt: number; // ms
  endedAt: number | null;
  pausedMs: number; // total time spent paused
  pauseFrom: number | null;
  segments: Fix[][]; // a new segment after each pause or signal gap
};

const GAP_MS = 30_000; // no fix for this long (screen was off): don't draw a straight line across
const DRAFT_EVERY_MS = 5_000;

const fresh = (kind: RecordKind = 'walk'): Rec => ({ phase: 'idle', kind, startedAt: 0, endedAt: null, pausedMs: 0, pauseFrom: null, segments: [] });

const [rec, setRec] = createSignal<Rec>(fresh());
const [position, setPosition] = createSignal<Fix | null>(null);
const [gpsError, setGpsError] = createSignal<'denied' | 'unavailable' | null>(null);
const [now, setNow] = createSignal(Date.now());

const stats = createRoot(() => createMemo(() => summarize(rec().segments)));

export { rec, position, gpsError };
export const isActive = () => ['recording', 'paused'].includes(rec().phase);

/** Timer seconds, without pauses. */
export const movingS = () => {
  const r = rec();
  if (!r.startedAt) return 0;
  const end = r.endedAt ?? r.pauseFrom ?? now();
  return Math.max(0, (end - r.startedAt - r.pausedMs) / 1000);
};
export const distanceM = () => stats().distanceM;
export const splitsS = () => stats().splitsS;

// --- persistence -------------------------------------------------------------------------------

let savedAt = 0;
const persist = (force = false) => {
  if (rec().phase === 'idle' || rec().phase === 'locating') return;
  if (!force && Date.now() - savedAt < DRAFT_EVERY_MS) return;
  savedAt = Date.now();
  storage.saveDraft({ ...rec(), savedAt });
};

const isDraft = (d: unknown): d is Rec & { savedAt: number } => {
  const r = d as Rec & { savedAt: number };
  return !!r && typeof r.startedAt === 'number' && Array.isArray(r.segments) && ['recording', 'paused', 'finished'].includes(r.phase);
};

/** A recording left behind by a reload or crash, until the user resumes or discards it. */
const [draft, setDraft] = createSignal(isDraft(storage.loadDraft()) ? (storage.loadDraft() as Rec & { savedAt: number }) : null);
export { draft };

/** Loads the draft as paused; the time the app was closed counts as a pause. */
export function resumeDraft() {
  const d = draft();
  if (!d) return;
  const { savedAt: at, ...r } = d;
  setRec(r.phase === 'recording' ? { ...r, phase: 'paused', pauseFrom: at } : r);
  setDraft(null);
}

// --- GPS & screen ------------------------------------------------------------------------------

let watchId: number | null = null;
let lastRawT = 0;
let ticker: ReturnType<typeof setInterval> | undefined;
let lock: WakeLockSentinel | null = null;

export const wakeLockSupported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

const holdScreen = async () => {
  try {
    lock = (await navigator.wakeLock?.request('screen')) ?? null;
  } catch {
    lock = null; // refused (low battery, not visible): the banner already asks to keep the screen on
  }
};
const releaseScreen = () => {
  void lock?.release();
  lock = null;
};
// The lock drops whenever the page is hidden; take it again on return.
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isActive()) void holdScreen();
  });

function onFix(p: GeolocationPosition) {
  const fix: Fix = { lat: p.coords.latitude, lng: p.coords.longitude, t: p.timestamp, acc: p.coords.accuracy };
  setPosition(fix);
  setGpsError(null);
  const r = rec();
  if (r.phase === 'locating' && fix.acc <= MAX_ACCURACY_M) return start();
  if (r.phase !== 'recording') return;

  const gap = lastRawT && fix.t - lastRawT > GAP_MS;
  lastRawT = fix.t;
  const segments = gap && r.segments.at(-1)?.length ? [...r.segments, []] : r.segments;
  const seg = segments.at(-1) ?? [];
  if (!accept(seg.at(-1), fix)) return segments !== r.segments ? setRec({ ...r, segments }) : undefined;
  setRec({ ...r, segments: [...segments.slice(0, -1), [...seg, fix]] });
  persist();
}

function onError(e: GeolocationPositionError) {
  if (e.code === e.PERMISSION_DENIED) {
    setGpsError('denied');
    stopWatch();
    if (rec().phase === 'locating') setRec(fresh(rec().kind));
  }
  // TIMEOUT / POSITION_UNAVAILABLE: keep watching, the signal often comes back.
}

const startWatch = () => {
  if (watchId !== null) return;
  if (!navigator.geolocation) return setGpsError('unavailable');
  watchId = navigator.geolocation.watchPosition(onFix, onError, { enableHighAccuracy: true, maximumAge: 0, timeout: 30_000 });
};
const stopWatch = () => {
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  watchId = null;
};
const tick = (on: boolean) => {
  clearInterval(ticker);
  if (on) ticker = setInterval(() => setNow(Date.now()), 1000);
};

// --- actions -----------------------------------------------------------------------------------

export const setKind = (kind: RecordKind) => setRec((r) => ({ ...r, kind }));

/** Asks for location (the permission prompt appears here) and starts once the signal is good. */
export function locate() {
  setGpsError(null);
  setRec((r) => ({ ...fresh(r.kind), phase: 'locating' }));
  startWatch();
  const p = position();
  if (p && p.acc <= MAX_ACCURACY_M && Date.now() - p.t < 10_000) start();
}

/** Starts the timer, even without a good fix ("Start anyway"). */
export function start() {
  const p = position();
  const first = p && p.acc <= MAX_ACCURACY_M && Date.now() - p.t < 10_000 ? [p] : [];
  lastRawT = p?.t ?? 0;
  setNow(Date.now());
  setRec((r) => ({ ...fresh(r.kind), phase: 'recording', startedAt: Date.now(), segments: [first] }));
  startWatch();
  tick(true);
  void holdScreen();
  persist(true);
}

export function pause() {
  setRec((r) => ({ ...r, phase: 'paused', pauseFrom: Date.now() }));
  persist(true);
}

export function resume() {
  setNow(Date.now());
  setRec((r) => ({ ...r, phase: 'recording', pausedMs: r.pausedMs + (Date.now() - (r.pauseFrom ?? Date.now())), pauseFrom: null, segments: [...r.segments, []] }));
  lastRawT = 0;
  startWatch();
  tick(true);
  void holdScreen();
  persist(true);
}

export function finish() {
  const t = Date.now();
  setRec((r) => ({ ...r, phase: 'finished', endedAt: r.pauseFrom ?? t }));
  stopWatch();
  tick(false);
  releaseScreen();
  persist(true);
}

/** Drops the recording (after Save, or Discard) and stops everything. */
export function reset() {
  stopWatch();
  tick(false);
  releaseScreen();
  storage.clearDraft();
  setDraft(null);
  setPosition(null);
  setRec((r) => fresh(r.kind));
}

/** The finished recording as a workout entry. */
export function toEntry(): WorkoutEntry {
  const r = rec();
  const moving = Math.round(movingS());
  return {
    id: `gps-${r.startedAt}`,
    date: toISODate(new Date(r.startedAt)),
    kind: r.kind,
    minutes: Math.min(600, Math.max(1, Math.round(moving / 60))),
    track: {
      startedAt: new Date(r.startedAt).toISOString(),
      distanceM: Math.round(distanceM()),
      movingS: Math.min(86_400, moving),
      elapsedS: Math.min(86_400, Math.round(((r.endedAt ?? Date.now()) - r.startedAt) / 1000)),
      route: encodeRoute(r.segments.map((s) => thin(s))),
      splitsS: splitsS(),
    },
  };
}
