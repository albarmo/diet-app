/** Keeps the screen on during a recording or guided workout. Re-taken when the page becomes visible again. */

let lock: WakeLockSentinel | null = null;
let wanted = false;

export const wakeLockSupported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

const request = async () => {
  try {
    lock = (await navigator.wakeLock?.request('screen')) ?? null;
  } catch {
    lock = null; // refused (low battery, page hidden): callers already ask to keep the screen on
  }
};

export const holdScreen = () => {
  wanted = true;
  void request();
};

export const releaseScreen = () => {
  wanted = false;
  void lock?.release();
  lock = null;
};

// The lock drops whenever the page is hidden.
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && wanted) void request();
  });
