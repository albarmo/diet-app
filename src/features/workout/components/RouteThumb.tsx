import type { Component } from 'solid-js';

import { decodeRoute } from '@/lib/geo';

const SIZE = 64;
const PAD = 6;

/** The route's shape as a small SVG: no map tiles, so lists stay light. */
const RouteThumb: Component<{ route: string; class?: string }> = (props) => {
  const path = () => {
    const segs = decodeRoute(props.route);
    const pts = segs.flat();
    if (pts.length < 2) return '';
    // Equirectangular projection: shrink longitude by cos(latitude) so shapes aren't stretched.
    const k = Math.cos((pts.reduce((n, p) => n + p.lat, 0) / pts.length) * (Math.PI / 180));
    const xs = pts.map((p) => p.lng * k);
    const ys = pts.map((p) => -p.lat);
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const scale = (SIZE - 2 * PAD) / Math.max(maxX - minX, maxY - minY, 1e-9);
    const ox = (SIZE - (maxX - minX) * scale) / 2;
    const oy = (SIZE - (maxY - minY) * scale) / 2;
    return segs
      .map((s) => s.map((p, i) => `${i ? 'L' : 'M'}${(ox + (p.lng * k - minX) * scale).toFixed(1)} ${(oy + (-p.lat - minY) * scale).toFixed(1)}`).join(''))
      .join('');
  };
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" class={props.class}>
      <path d={path()} fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
};

export default RouteThumb;
