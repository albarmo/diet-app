import Lenis from 'lenis';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth scrolling for the whole document. Skipped when the user prefers reduced motion. Returns a stop function. */
export function startLenis() {
  if (reducedMotion()) return () => {};
  const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
  return () => lenis.destroy();
}
