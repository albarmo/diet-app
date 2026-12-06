import { createEffect, createSignal, onCleanup, onMount, Show, type Component } from 'solid-js';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed } from 'lucide-solid';

import { t } from '@/i18n';
import type { Fix, Point } from '@/lib/geo';

// shortcut: OSM's public tiles allow light personal use with attribution; point this at a tile provider if the app gets real traffic.
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const CLOSE_ZOOM = 16;

type Props = {
  segments: Point[][];
  /** Live position: shown as a dot with its accuracy halo. */
  position?: Fix | null;
  /** Recording: keep the position centered until the user pans. Otherwise the map fits the route. */
  follow?: boolean;
  class?: string;
};

/** Leaflet + OpenStreetMap route map. Lines and dots are SVG paths styled from theme tokens in index.css. */
const RouteMap: Component<Props> = (props) => {
  let el!: HTMLDivElement;
  let map: L.Map | undefined;
  const [following, setFollowing] = createSignal(true);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  onMount(() => {
    const m = (map = L.map(el, { zoomControl: false }).setView([-2.5, 118], 4));
    L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(m);
    const line = L.polyline([], { className: 'route-line', weight: 5, lineCap: 'round', lineJoin: 'round' }).addTo(m);
    const start = L.circleMarker([0, 0], { radius: 5, className: 'route-start', weight: 2, fillOpacity: 1 });
    const halo = L.circle([0, 0], { radius: 1, className: 'route-accuracy', stroke: false, fillOpacity: 0.15 });
    const dot = L.circleMarker([0, 0], { radius: 7, className: 'route-dot', weight: 3, fillOpacity: 1 });
    m.on('dragstart', () => setFollowing(false));
    // Leaflet only watches window resizes; the map also changes size with the panel below it.
    const resize = new ResizeObserver(() => m.invalidateSize());
    resize.observe(el);
    onCleanup(() => {
      resize.disconnect();
      m.remove();
    });

    createEffect(() => {
      const segs = props.segments.filter((s) => s.length).map((s) => s.map((p) => L.latLng(p.lat, p.lng)));
      line.setLatLngs(segs);
      if (segs.length) start.setLatLng(segs[0][0]).addTo(m);
      else start.remove();
      // Fit the route, unless following a live position (a resumed recording has none yet).
      if (segs.length && !(props.follow && props.position)) m.fitBounds(line.getBounds(), { padding: [28, 28], maxZoom: 17, animate: false });
    });

    createEffect(() => {
      const p = props.position;
      if (!p) return;
      dot.setLatLng(p).addTo(m);
      halo.setLatLng(p).setRadius(p.acc).addTo(m);
      if (props.follow && following()) m.setView(p, Math.max(m.getZoom(), CLOSE_ZOOM), { animate: !reduce });
    });
  });

  const recenter = () => {
    setFollowing(true);
    if (props.position) map?.setView(props.position, Math.max(map.getZoom(), CLOSE_ZOOM), { animate: !reduce });
  };

  return (
    // isolate: Leaflet's panes use z-index 400–1000, keep them under the app's sheets and toasts.
    <div class={`relative isolate overflow-hidden bg-surface-muted ${props.class ?? ''}`}>
      <div ref={el} class="size-full" role="region" aria-label={t('workout.map')} />
      <Show when={props.follow && props.position && !following()}>
        <button
          type="button"
          aria-label={t('workout.recenter')}
          title={t('workout.recenter')}
          onClick={recenter}
          class="absolute right-3 bottom-3 z-[1000] grid size-11 place-items-center rounded-full bg-surface text-foreground shadow-md ring-1 ring-border transition-transform duration-150 ease-out active:scale-95"
        >
          <LocateFixed size={20} aria-hidden="true" />
        </button>
      </Show>
    </div>
  );
};

export default RouteMap;
