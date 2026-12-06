/** GPS math for recorded activities: distance, filtering, splits, and compact route storage. */

export type Point = { lat: number; lng: number };
/** A GPS fix: position, time (ms) and accuracy radius (m). */
export type Fix = Point & { t: number; acc: number };

const EARTH_M = 6_371_008.8;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in meters (haversine). */
export function distance(a: Point, b: Point) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * EARTH_M * Math.asin(Math.sqrt(h));
}

export const MAX_ACCURACY_M = 25;
const MIN_STEP_M = 3; // smaller moves are jitter while standing still
const MAX_SPEED_MS = 12; // faster than a sprinter: a GPS jump

/** Whether a raw fix should join the track after `prev` (the last accepted fix of the segment). */
export function accept(prev: Fix | undefined, next: Fix) {
  if (next.acc > MAX_ACCURACY_M) return false;
  if (!prev) return true;
  const d = distance(prev, next);
  if (d < MIN_STEP_M) return false;
  const dt = (next.t - prev.t) / 1000;
  return dt > 0 && d / dt <= MAX_SPEED_MS;
}

/**
 * Distance and per-km split times of a track. Segments are separated by pauses or signal gaps:
 * no distance is counted between them.
 */
export function summarize(segments: Fix[][]) {
  const splitsS: number[] = [];
  let distanceM = 0;
  let timeS = 0;
  let lastSplit = 0;
  for (const seg of segments)
    for (let i = 1; i < seg.length; i++) {
      const d = distance(seg[i - 1], seg[i]);
      const dt = (seg[i].t - seg[i - 1].t) / 1000;
      // A step may cross a km boundary: interpolate the time at the boundary.
      while (d > 0 && distanceM + d >= (splitsS.length + 1) * 1000) {
        const at = timeS + (((splitsS.length + 1) * 1000 - distanceM) / d) * dt;
        splitsS.push(Math.round(at - lastSplit));
        lastSplit = at;
      }
      distanceM += d;
      timeS += dt;
    }
  return { distanceM, splitsS };
}

/** Drops points closer than `minM` to the last kept one; keeps both ends. */
export function thin<P extends Point>(points: P[], minM = 5): P[] {
  if (points.length < 3) return points;
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) if (distance(out[out.length - 1], points[i]) >= minM) out.push(points[i]);
  out.push(points[points.length - 1]);
  return out;
}

// Encoded polyline (precision 5): about 6 characters per point. Segments are joined by a space,
// which the encoding never produces.
export function encodeRoute(segments: Point[][]) {
  return segments
    .filter((s) => s.length)
    .map((seg) => {
      let out = '';
      let pLat = 0;
      let pLng = 0;
      const put = (n: number) => {
        let v = n < 0 ? ~(n << 1) : n << 1;
        while (v >= 0x20) {
          out += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
          v >>= 5;
        }
        out += String.fromCharCode(v + 63);
      };
      for (const p of seg) {
        const lat = Math.round(p.lat * 1e5);
        const lng = Math.round(p.lng * 1e5);
        put(lat - pLat);
        put(lng - pLng);
        pLat = lat;
        pLng = lng;
      }
      return out;
    })
    .join(' ');
}

export function decodeRoute(route: string): Point[][] {
  return route
    .split(' ')
    .filter(Boolean)
    .map((s) => {
      const pts: Point[] = [];
      let i = 0;
      let lat = 0;
      let lng = 0;
      const next = () => {
        let r = 0;
        let shift = 0;
        let b: number;
        do {
          b = s.charCodeAt(i++) - 63;
          r |= (b & 0x1f) << shift;
          shift += 5;
        } while (b >= 0x20);
        return r & 1 ? ~(r >> 1) : r >> 1;
      };
      while (i < s.length) {
        lat += next();
        lng += next();
        pts.push({ lat: lat / 1e5, lng: lng / 1e5 });
      }
      return pts;
    });
}

/** "1:05:09" or "5:09". */
export function clock(totalS: number) {
  const s = Math.max(0, Math.floor(totalS));
  const mm = String(Math.floor((s % 3600) / 60));
  const ss = String(s % 60).padStart(2, '0');
  return s >= 3600 ? `${Math.floor(s / 3600)}:${mm.padStart(2, '0')}:${ss}` : `${mm}:${ss}`;
}

/** Pace as "m:ss" per km; "—" until there is enough distance to mean anything. */
export function pace(seconds: number, meters: number) {
  return meters < 50 ? '—' : clock(seconds / (meters / 1000));
}
