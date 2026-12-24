/** Pixels between neighbouring points of the sheet. */
export const gap = 15;
/** Pixels per second. Every wave on the sheet travels at this one speed. */
export const speed = 280;
/** Seconds per step, far inside the stability limit of 0.86 gap / speed. */
export const tick = 1 / 240;

/** Share of its speed a point loses each second. */
const friction = 0.7;
/** Rows outside the view that soak waves up, so none bounce off the edges. */
const margin = 16;
const soak = 10;

const read = (values: Float32Array, i: number) => values[i] ?? 0;

/** A finger on the sheet: where, how deep, and how wide in pixels. */
export type Press = { x: number; y: number; depth: number; size: number };

/** An elastic sheet that follows the damped wave equation in two dimensions,
 *
 *   ∂²u/∂t² = c² ∇²(u − s) − γ ∂u/∂t
 *
 * where `s` is the dent the fingers are pressing. A finger held still leaves
 * exactly that dent, and one that moves or lifts sends out waves. */
export function sheet(width: number, height: number) {
  const columns = Math.ceil(width / gap) + 1 + 2 * margin;
  const rows = Math.ceil(height / gap) + 1 + 2 * margin;
  const count = columns * rows;
  const u = new Float32Array(count);
  const velocity = new Float32Array(count);
  const bent = new Float32Array(count);
  const stiffness = ((speed * tick) / gap) ** 2;
  const keep = Float32Array.from({ length: count }, (_, i) => {
    const x = i % columns;
    const y = Math.floor(i / columns);
    const edge = Math.min(x, y, columns - 1 - x, rows - 1 - y);
    const depth = Math.max(0, 1 - edge / margin);
    return Math.exp(-tick * (friction + soak * depth ** 2));
  });

  const step = (presses: Press[]) => {
    bent.set(u);
    for (const { x, y, depth, size } of presses) {
      const bell = (far: number) => Math.exp(-(far ** 2) / (2 * size ** 2));
      const across = Float32Array.from({ length: columns }, (_, i) =>
        bell((i - margin) * gap - x),
      );
      for (let row = 0; row < rows; row++) {
        const dent = depth * bell((row - margin) * gap - y);
        if (Math.abs(dent) < 1e-4) continue;
        for (let i = 0; i < columns; i++) {
          const here = row * columns + i;
          bent[here] = read(bent, here) + dent * read(across, i);
        }
      }
    }
    // Nine points rather than five, or rings come out square.
    for (let y = 1; y < rows - 1; y++) {
      for (let i = y * columns + 1; i < (y + 1) * columns - 1; i++) {
        const up = i - columns;
        const down = i + columns;
        const sides =
          read(bent, i - 1) +
          read(bent, i + 1) +
          read(bent, up) +
          read(bent, down);
        const corners =
          read(bent, up - 1) +
          read(bent, up + 1) +
          read(bent, down - 1) +
          read(bent, down + 1);
        const curve = (4 * sides + corners - 20 * read(bent, i)) / 6;
        velocity[i] = (read(velocity, i) + stiffness * curve) * read(keep, i);
      }
    }
    for (let i = 0; i < count; i++) u[i] = read(u, i) + read(velocity, i);
  };

  /** Height and slope at a point of the view, counted from its corner.
   * `ahead` is how much of the last step has yet to pass, from 0 to 1. */
  const at = (column: number, row: number, ahead = 0) => {
    const i = (row + margin) * columns + column + margin;
    const height = (j: number) => read(u, j) - read(velocity, j) * ahead;
    return {
      u: height(i),
      dx: (height(i + 1) - height(i - 1)) / (2 * gap),
      dy: (height(i + columns) - height(i - columns)) / (2 * gap),
    };
  };

  return { step, at };
}

const swells = [
  { angle: 0.95, length: 760, share: 0.5 },
  { angle: 0.35, length: 540, share: 0.3 },
  { angle: 1.6, length: 430, share: 0.2 },
].map(({ angle, length, share }) => {
  const k = (2 * Math.PI) / length;
  return { kx: k * Math.cos(angle), ky: k * Math.sin(angle), k, share };
});

/** The swell that is always there: plane waves, between −1 and 1. With
 * ω = c|k| each solves the same equation, so it adds to the sheet's. */
export function swell(x: number, y: number, time: number) {
  const sum = { u: 0, dx: 0, dy: 0 };
  for (const { kx, ky, k, share } of swells) {
    const phase = kx * x + ky * y - speed * k * time;
    sum.u += share * Math.cos(phase);
    sum.dx -= share * kx * Math.sin(phase);
    sum.dy -= share * ky * Math.sin(phase);
  }
  return sum;
}
