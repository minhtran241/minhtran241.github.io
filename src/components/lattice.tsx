'use client';

import { useEffect, useRef } from 'react';
import { gap, sheet, swell, tick } from './wave';

/** Milliseconds without a disturbance before the sheet comes to rest. */
const rest = 5000;
/** A dot stands on every second point; the ones between bend the links. */
const spacing = 2 * gap;
/** How wide a finger is, and how deep it goes hovering, landing, pressing. */
const size = 54;
const hover = 1;
const landing = 1.6;
const pressing = 2.6;
/** The shortest press in seconds, so that a quick tap still goes in. */
const hold = 0.12;
/** How far a slope carries a point sideways, and how high the swell is. */
const pull = 1500;
const calmHeight = 0.2;
/** No point goes further than this from home, or the links would cross. */
const furthest = 20;

/** A value that follows its target smoothly and never overshoots. */
function follower(value: number, stiffness: number) {
  let speed = 0;
  return {
    value,
    target: value,
    step() {
      const force = stiffness * (this.target - this.value) - 2 * speed;
      speed += force * stiffness * tick;
      this.value += speed * tick;
    },
  };
}

function finger(x: number, y: number) {
  return {
    x: follower(x, 40),
    y: follower(y, 40),
    depth: follower(0, 24),
    /** Until this second it stays at `pressing`, or `landing`. */
    until: 0,
    least: 0,
  };
}

/** A sheet of points that carries waves; `wave.ts` has the equation. Points
 * grow with the height and lean towards the crests, as they do on water.
 * At rest it shows only on the right; anywhere else a disturbance reveals it. */
export function Lattice() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    /** By pointer, so that every finger on a touch screen counts. */
    const fingers = new Map<number | string, ReturnType<typeof finger>>();
    let water = sheet(0, 0);
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let last = 0;
    let woken = 0;
    /** Seconds the sheet has lived, and how many of them are worked out. */
    let clock = 0;
    let solved = 0;
    /** The swell has its own time, which slows to a halt before a rest. */
    let drift = 0;
    let pace = 0;

    const build = () => {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const { color } = getComputedStyle(canvas);
      context.fillStyle = color;
      context.strokeStyle = color;
      water = sheet(width, height);
      // Resizing clears a canvas, so it is redrawn even while off screen.
      draw();
    };

    const advance = () => {
      for (; solved < clock; solved += tick) {
        const presses = [];
        for (const [id, { x, y, depth, until, least }] of fingers) {
          const target = depth.target;
          if (solved < until) depth.target = Math.max(target, least);
          for (const part of [x, y, depth]) part.step();
          depth.target = target;
          if (target === 0 && solved >= until && depth.value < 0.001) {
            fingers.delete(id);
          }
          presses.push({ x: x.value, y: y.value, depth: depth.value, size });
        }
        water.step(presses);
      }
    };

    /** Where a point of the sheet is drawn, and how disturbed it is. */
    const place = (column: number, row: number) => {
      const homeX = column * gap;
      const homeY = row * gap;
      // Screens and steps do not keep the same time, so drawings fall between.
      const here = water.at(column, row, (solved - clock) / tick);
      const base = swell(homeX, homeY, drift);
      const calm = width < 768 ? 0.67 : 0.5;
      const shown = Math.max(0, (homeX / width - calm) / (1 - calm));
      // Height and slope take turns as a wave passes; together they are steady.
      const stir = Math.hypot(here.u, size * here.dx, size * here.dy);
      const dx = pull * (here.dx + calmHeight * base.dx);
      const dy = pull * (here.dy + calmHeight * base.dy);
      const held = Math.hypot(1, dx / furthest, dy / furthest);
      return {
        x: homeX + dx / held,
        y: homeY + dy / held,
        lift: (1 + Math.tanh(base.u + here.u)) / 2,
        shown,
        // Fainter on the left, where it passes behind small text.
        strain:
          (1 - Math.exp(-1.8 * stir)) * (0.35 + 0.65 * Math.min(1, shown * 3)),
      };
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const columns = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const dots = Array.from({ length: columns * rows }, (_, i) =>
        place(2 * (i % columns), 2 * Math.floor(i / columns) + 1),
      );
      for (const [i, p] of dots.entries()) {
        const column = i % columns;
        const row = Math.floor(i / columns);
        // Links appear only where the sheet is disturbed.
        for (const [x, y] of p.strain > 0.01
          ? ([
              [1, 0],
              [0, 1],
            ] as const)
          : []) {
          const q = column + x < columns && dots[i + x + y * columns];
          if (!q) continue;
          const middle = place(2 * column + x, 2 * row + 1 + y);
          context.globalAlpha = middle.strain * 0.45;
          context.beginPath();
          context.moveTo(p.x, p.y);
          context.quadraticCurveTo(
            2 * middle.x - (p.x + q.x) / 2,
            2 * middle.y - (p.y + q.y) / 2,
            q.x,
            q.y,
          );
          context.stroke();
        }
        const alpha = (0.24 + p.lift ** 2 * 0.76) * p.shown + p.strain * 0.6;
        if (alpha < 0.01) continue;
        context.globalAlpha = Math.min(1, alpha);
        context.beginPath();
        context.arc(p.x, p.y, 1 + p.lift ** 2 * 2.1, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const run = (now: number) => {
      const left = rest - (now - woken);
      if (left <= 0) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(run);
      const passed = Math.min(Math.max(now - last, 0), 50) / 1000;
      last = now;
      pace += (Math.min(1, left / 1000) - pace) * Math.min(1, passed * 5);
      clock += passed;
      drift += passed * pace;
      advance();
      draw();
    };

    const wake = () => {
      woken = performance.now();
      if (frame) return;
      last = woken;
      pace = 0;
      frame = requestAnimationFrame(run);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (still.matches) {
        fingers.clear();
        build();
      } else if (visible) {
        wake();
      }
    };

    /** The finger with this id, put down at this place if it is new. */
    const touch = (id: number | string, x: number, y: number) => {
      const known = fingers.get(id) ?? finger(x, y);
      fingers.set(id, known);
      known.x.target = x;
      known.y.target = y;
      wake();
      return known;
    };

    // A mouse rests on the sheet and presses with its button; a finger only
    // presses. Letting go sends the wave, however long it was held.
    const point = (event: PointerEvent) => {
      if (still.matches || !visible) return;
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      const over =
        y > -gap && y < height + gap && event.type !== 'pointercancel';
      const down = over && (event.buttons & 1) === 1;
      const depth = down
        ? pressing
        : over && event.pointerType === 'mouse'
          ? hover
          : 0;
      if (depth === 0 && !fingers.has(event.pointerId)) return;
      const known = touch(event.pointerId, x, y);
      if (down && known.depth.target !== pressing) {
        known.until = clock + hold;
        known.least = pressing;
      }
      known.depth.target = depth;
    };

    // Every new word in the headline taps the sheet where it lands.
    const band = canvas.closest('header, footer');
    const land = (event: Event) => {
      if (!(event instanceof AnimationEvent && event.target instanceof Element))
        return;
      if (!visible || !event.animationName.startsWith('roll-')) return;
      const box = canvas.getBoundingClientRect();
      const word = event.target.getBoundingClientRect();
      const x = word.left + word.width / 2 - box.left;
      const known = touch(`word ${event.timeStamp}`, x, word.top - box.top);
      known.until = clock + hold;
      known.least = landing;
    };

    const leave = () => {
      for (const { depth } of fingers.values()) depth.target = 0;
      if (visible && !still.matches) wake();
    };

    const seen = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    const resized = new ResizeObserver(() => {
      build();
      update();
    });
    seen.observe(canvas);
    resized.observe(canvas);
    still.addEventListener('change', update);
    const moves = [
      'pointermove',
      'pointerdown',
      'pointerup',
      'pointercancel',
    ] as const;
    for (const name of moves) {
      window.addEventListener(name, point, { passive: true });
    }
    band?.addEventListener('animationstart', land);
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      still.removeEventListener('change', update);
      for (const name of moves) window.removeEventListener(name, point);
      band?.removeEventListener('animationstart', land);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={ref} className="size-full" />
    </div>
  );
}
