import { expect, test } from '@playwright/test';
import { gap, sheet, speed, swell, tick } from '../src/components/wave';

const cells = 120;
const middle = cells / 2;

/** Taps the middle of a square sheet and follows the points named. */
function tap(points: [number, number][], seconds = 3) {
  const size = cells * gap;
  const water = sheet(size, size);
  const peaks = points.map(() => ({ u: 0, time: 0 }));
  for (let time = 0; time < seconds; time += tick) {
    const depth = time < 0.24 ? Math.sin((Math.PI * time) / 0.24) : 0;
    water.step([{ x: size / 2, y: size / 2, depth, size: 60 }]);
    for (const [i, [column, row]] of points.entries()) {
      const { u } = water.at(middle + column, middle + row);
      const peak = peaks[i];
      if (peak && Math.abs(u) > Math.abs(peak.u))
        Object.assign(peak, { u, time });
    }
  }
  return { water, peaks };
}

test('a ring is round and travels at the speed of the sheet', () => {
  const { peaks } = tap([
    [20, 0],
    [40, 0],
    [0, 40],
    [28, 28],
  ]);
  const [near, right, down, corner] = peaks;
  if (!near || !right || !down || !corner) throw new Error('no peaks');
  const measured = (20 * gap) / (right.time - near.time);
  expect(Math.abs(measured / speed - 1)).toBeLessThan(0.06);
  expect(down.u).toBeCloseTo(right.u, 5);
  expect(Math.abs(corner.u / right.u - 1)).toBeLessThan(0.05);

  // Twice as far out: 1/√2 from spreading, the rest from friction.
  const friction = Math.exp((-0.7 / 2) * (right.time - near.time));
  const spread = right.u / near.u / friction;
  expect(Math.abs(spread * Math.SQRT2 - 1)).toBeLessThan(0.08);
});

test('waves leave the sheet instead of bouncing back', () => {
  const { water, peaks } = tap([[0, 0]], 9);
  expect(Math.abs(water.at(middle, middle).u)).toBeLessThan(
    Math.abs(peaks[0]?.u ?? 0) * 0.01,
  );
});

test('a finger held still leaves the dent it presses', () => {
  const water = sheet(900, 900);
  const press = { x: 450, y: 450, depth: 1, size: 60 };
  for (let time = 0; time < 12; time += tick) water.step([press]);
  expect(water.at(30, 30).u).toBeCloseTo(-1, 1);
  expect(water.at(34, 30).u).toBeCloseTo(-Math.exp(-0.5), 1);
});

test('the swell solves the same equation', () => {
  const d = 0.5;
  const s = d / speed;
  for (const [x, y, t] of [
    [100, 200, 1],
    [840, 90, 7.3],
  ] as const) {
    const here = swell(x, y, t).u;
    const bend =
      swell(x + d, y, t).u +
      swell(x - d, y, t).u +
      swell(x, y + d, t).u +
      swell(x, y - d, t).u -
      4 * here;
    const push = swell(x, y, t + s).u + swell(x, y, t - s).u - 2 * here;
    expect(Math.abs(push / bend - 1)).toBeLessThan(0.001);
  }
});
