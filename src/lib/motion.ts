import Lenis from 'lenis';
import { onCleanup } from 'solid-js';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth scrolling for the whole document. Skipped when the user prefers reduced motion. Returns a stop function. */
export function startLenis() {
  if (reducedMotion()) return () => {};
  const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
  return () => lenis.destroy();
}

/** Ref callback: sets `data-in` once the element scrolls into view (pairs with `.reveal` in index.css). */
export function reveal(el: HTMLElement) {
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.in = '';
      io.disconnect();
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  io.observe(el);
  onCleanup(() => io.disconnect());
}

/**
 * Calls `cb` with 0..1 as `el` scrolls past: for an element taller than the screen, 0 = its top at the top of
 * the screen and 1 = its bottom at the bottom (sticky scenes); for a shorter one, 1 = scrolled its own height.
 * Lenis drives native scroll, so plain scroll events suffice.
 * Must run inside a component (uses onCleanup).
 */
export function scrollProgress(el: HTMLElement, cb: (p: number) => void) {
  let frame = 0;
  const update = () => {
    frame = 0;
    const rect = el.getBoundingClientRect();
    const range = rect.height > window.innerHeight ? rect.height - window.innerHeight : rect.height;
    cb(Math.min(1, Math.max(0, -rect.top / range)));
  };
  const onScroll = () => {
    frame ||= requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
  onCleanup(() => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    cancelAnimationFrame(frame);
  });
}
