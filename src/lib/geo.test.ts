import { describe, expect, it } from 'vitest';

import { accept, clock, decodeRoute, distance, encodeRoute, pace, summarize, thin, type Fix } from './geo';

const monas = { lat: -6.1754, lng: 106.8272 };
const bundaranHI = { lat: -6.195, lng: 106.8231 };

// A straight run north from the equator: 1 m every `stepM`, one fix per second at `speed` m/s.
const run = (meters: number, speed: number, t0 = 0): Fix[] =>
  Array.from({ length: Math.floor(meters / speed) + 1 }, (_, i) => ({ lat: (i * speed) / 111_195, lng: 0, t: t0 + i * 1000, acc: 5 }));

describe('geo', () => {
  it('measures great-circle distance', () => expect(distance(monas, bundaranHI) / 1000).toBeCloseTo(2.23, 1));

  it('round-trips routes with gaps through the polyline encoding', () => {
    const segments = [[monas, bundaranHI], [{ lat: -6.2, lng: 106.81 }]];
    const back = decodeRoute(encodeRoute(segments));
    expect(back).toHaveLength(2);
    back.flat().forEach((p, i) => {
      expect(p.lat).toBeCloseTo(segments.flat()[i].lat, 5);
      expect(p.lng).toBeCloseTo(segments.flat()[i].lng, 5);
    });
  });

  it('rejects inaccurate fixes, jitter and GPS jumps', () => {
    const a: Fix = { lat: 0, lng: 0, t: 0, acc: 5 };
    expect(accept(undefined, { ...a, acc: 60 })).toBe(false);
    expect(accept(a, { lat: 0.00001, lng: 0, t: 1000, acc: 5 })).toBe(false); // ~1 m
    expect(accept(a, { lat: 0.00045, lng: 0, t: 1000, acc: 5 })).toBe(false); // ~50 m in 1 s
    expect(accept(a, { lat: 0.00003, lng: 0, t: 1000, acc: 5 })).toBe(true); // ~3.3 m in 1 s
  });

  it('times each full km and skips the gap between segments', () => {
    const first = run(1500, 3); // 1.5 km at 3 m/s
    const second = run(1600, 2.5, 10_000_000).map((f) => ({ ...f, lat: f.lat + 1 })); // far away, after a gap
    const { distanceM, splitsS } = summarize([first, second]);
    expect(distanceM).toBeCloseTo(3100, -1);
    expect(splitsS[0]).toBeCloseTo(333, -1);
    // km 2: 500 m at 3 m/s + 500 m at 2.5 m/s
    expect(splitsS[1]).toBeCloseTo(167 + 200, -1);
    expect(splitsS).toHaveLength(3);
  });

  it('thins close points but keeps both ends', () => {
    const pts = run(100, 1);
    const out = thin(pts, 10);
    expect(out[0]).toBe(pts[0]);
    expect(out.at(-1)).toBe(pts.at(-1));
    expect(out.length).toBeLessThan(15);
  });

  it('formats clock and pace', () => {
    expect(clock(309)).toBe('5:09');
    expect(clock(3909)).toBe('1:05:09');
    expect(pace(1800, 5000)).toBe('6:00');
    expect(pace(30, 0)).toBe('—');
  });
});
