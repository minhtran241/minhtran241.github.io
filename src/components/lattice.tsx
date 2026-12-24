'use client';

import { useEffect, useRef } from 'react';
import { gap, type Press, sheet, swell, tick } from './wave';

/** Milliseconds without a disturbance before the sheet comes to rest. */
const rest = 5000;
/** Seconds a tap stays down. */
const hold = 0.24;
/** How far a slope carries a point sideways, and how high the swell is. */
const pull = 1500;
const calmHeight = 0.2;

type Tap = { x: number; y: number; depth: number; start: number };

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
    const finger = { x: 0, y: 0, depth: 0, size: 48 };
    const pointer = { x: 0, y: 0, down: false };
    let taps: Tap[] = [];
    let water = sheet(0, 0);
    let columns = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let last = 0;
    /** Seconds the sheet has lived, and how many of them are worked out. */
    let clock = 0;
    let solved = 0;
    let woken = 0;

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
      columns = Math.ceil(width / gap) + 1;
      rows = Math.ceil(height / gap) + 1;
      water = sheet(width, height);
      // Resizing clears a canvas, so it is redrawn even while off screen.
      draw();
    };

    const advance = () => {
      for (; solved < clock; solved += tick) {
        // The finger glides to the pointer, and eases on and off the sheet.
        if (finger.depth < 0.01)
          Object.assign(finger, { x: pointer.x, y: pointer.y });
        finger.x += (pointer.x - finger.x) * 0.08;
        finger.y += (pointer.y - finger.y) * 0.08;
        finger.depth += ((pointer.down ? 1 : 0) - finger.depth) * 0.03;
        taps = taps.filter((tap) => solved - tap.start < hold);
        const presses: Press[] = taps.map(({ x, y, depth, start }) => ({
          x,
          y,
          depth: depth * Math.sin((Math.PI * (solved - start)) / hold),
          size: 60,
        }));
        if (finger.depth > 0.01) presses.push(finger);
        water.step(presses);
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const calm = width < 768 ? 0.67 : 0.5;
      const points = Array.from({ length: columns * rows }, (_, i) => {
        const column = i % columns;
        const row = Math.floor(i / columns);
        const homeX = column * gap;
        const homeY = (row + 0.5) * gap;
        const here = water.at(column, row);
        const base = swell(homeX, homeY, clock);
        const shown = Math.max(0, (homeX / width - calm) / (1 - calm));
        const strain =
          (1 - Math.exp((-pull * Math.hypot(here.dx, here.dy)) / 9)) *
          // Fainter on the left, where it passes behind small text.
          (0.35 + 0.65 * Math.min(1, shown * 3));
        return {
          x: homeX + pull * (here.dx + calmHeight * base.dx),
          y: homeY + pull * (here.dy + calmHeight * base.dy),
          lift: Math.min(1, Math.max(0, (base.u + 1) / 2 + here.u)),
          shown,
          strain,
        };
      });

      for (const [i, p] of points.entries()) {
        // Links appear only where the sheet is disturbed.
        if (p.strain > 0.03) {
          context.globalAlpha = p.strain * 0.45;
          context.beginPath();
          const right = (i + 1) % columns ? points[i + 1] : undefined;
          for (const q of [right, points[i + columns]]) {
            if (!q) continue;
            context.moveTo(p.x, p.y);
            context.lineTo(q.x, q.y);
          }
          context.stroke();
        }
        const alpha = (0.26 + p.lift ** 2 * 0.6) * p.shown + p.strain * 0.8;
        if (alpha < 0.02) continue;
        context.globalAlpha = Math.min(1, alpha);
        context.beginPath();
        context.arc(p.x, p.y, 1 + p.lift ** 2 * 1.9, 0, Math.PI * 2);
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
      // About 60 drawings a second are enough on a 120 Hz screen.
      if (now - last < 12) return;
      // Time slows down over the last second instead of stopping dead.
      clock += (Math.min(now - last, 50) / 1000) * Math.min(1, left / 1000);
      last = now;
      advance();
      draw();
    };

    const wake = () => {
      woken = performance.now();
      if (!frame) frame = requestAnimationFrame(run);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (still.matches) {
        build();
      } else if (visible) {
        wake();
      }
    };

    const move = (event: PointerEvent) => {
      if (still.matches || event.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top - gap / 2;
      pointer.down =
        pointer.y > -gap && pointer.y < height && pointer.x <= width;
      if (visible) wake();
    };

    // A click or tap anywhere on the band sends a wave through the sheet.
    const band = canvas.closest('header, footer');
    const send = (x: number, y: number, depth: number) => {
      const box = canvas.getBoundingClientRect();
      taps.push({
        x: x - box.left,
        y: y - box.top - gap / 2,
        depth,
        start: solved,
      });
      wake();
    };
    const tap = (event: Event) => {
      if (still.matches || !(event instanceof PointerEvent)) return;
      send(event.clientX, event.clientY, 2.4);
    };
    // So does every new word in the headline, from where it lands.
    const land = (event: Event) => {
      if (!(event instanceof AnimationEvent && event.target instanceof Element))
        return;
      if (!visible || !event.animationName.startsWith('roll-')) return;
      const box = event.target.getBoundingClientRect();
      send(box.left + box.width / 2, box.top, 1.6);
    };

    const leave = () => {
      pointer.down = false;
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
    window.addEventListener('pointermove', move, { passive: true });
    band?.addEventListener('pointerdown', tap, { passive: true });
    band?.addEventListener('animationstart', land);
    document.documentElement.addEventListener('pointerleave', leave);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      still.removeEventListener('change', update);
      window.removeEventListener('pointermove', move);
      band?.removeEventListener('pointerdown', tap);
      band?.removeEventListener('animationstart', land);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={ref} className="size-full" />
    </div>
  );
}
