'use client';

import { useEffect, useRef } from 'react';

const gap = 30;
const reach = 150;
/** Milliseconds without a pointer before the grid comes to rest. */
const rest = 5000;

/** How fast a tap spreads, in pixels per second, and how wide its front is. */
const speed = 620;
const front = 70;

type Point = {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

/** An ordered grid of points. The pointer disturbs it and it springs back.
 * At rest it shows only on the right; anywhere else a disturbance reveals it. */
export function Lattice() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: -9999, y: -9999 };
    let points: Point[] = [];
    let waves: { x: number; y: number; start: number }[] = [];
    let columns = 0;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let last = 0;
    let clock = 0;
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
      const rows = Math.ceil(height / gap) + 1;
      points = Array.from({ length: columns * rows }, (_, i) => {
        const x = (i % columns) * gap;
        const y = (Math.floor(i / columns) + 0.5) * gap;
        return { homeX: x, homeY: y, x, y, vx: 0, vy: 0 };
      });
      // Resizing clears a canvas, so it is redrawn even while off screen.
      draw(clock);
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const now = performance.now();
      waves = waves.filter((w) => {
        const farX = Math.max(Math.abs(w.x), Math.abs(width - w.x));
        const farY = Math.max(Math.abs(w.y), Math.abs(height - w.y));
        const far = Math.hypot(farX, farY) + front;
        return ((now - w.start) / 1000) * speed < far;
      });
      const calm = width < 768 ? 0.67 : 0.5;

      for (const p of points) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        const push = distance < reach ? (1 - distance / reach) * 2.6 : 0;
        for (const wave of waves) {
          const wx = p.homeX - wave.x;
          const wy = p.homeY - wave.y;
          const away = Math.hypot(wx, wy) || 1;
          const edge = Math.abs(away - ((now - wave.start) / 1000) * speed);
          if (edge > front) continue;
          const kick = (1 - edge / front) * 1.9;
          p.vx += (wx / away) * kick;
          p.vy += (wy / away) * kick;
        }
        p.vx = (p.vx + (dx / distance) * push + (p.homeX - p.x) * 0.045) * 0.86;
        p.vy = (p.vy + (dy / distance) * push + (p.homeY - p.y) * 0.045) * 0.86;
        p.x += p.vx;
        p.y += p.vy;
      }

      // Links appear only where the grid is strained.
      for (const [i, p] of points.entries()) {
        const shown = Math.max(0, (p.homeX / width - calm) / (1 - calm));
        // Fainter on the left, where it passes behind small text.
        const strain =
          Math.min(1, Math.hypot(p.x - p.homeX, p.y - p.homeY) / 26) *
          (0.35 + 0.65 * Math.min(1, shown * 3));
        const wave =
          (Math.sin(p.homeX * 0.012 + p.homeY * 0.017 - time * 0.9) + 1) / 2;
        if (strain > 0.03) {
          context.globalAlpha = strain * 0.45;
          context.beginPath();
          const right = (i + 1) % columns ? points[i + 1] : undefined;
          const below = points[i + columns];
          for (const q of [right, below]) {
            if (!q) continue;
            context.moveTo(p.x, p.y);
            context.lineTo(q.x, q.y);
          }
          context.stroke();
        }
        const alpha = (0.22 + wave ** 3 * 0.6) * shown + strain;
        if (alpha < 0.02) continue;
        context.globalAlpha = Math.min(1, alpha);
        context.beginPath();
        context.arc(
          p.x,
          p.y,
          1.1 + wave ** 3 * 1.1 + strain * 1.4,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const left = rest - (now - woken);
      if (left <= 0) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
      // Hold 120 Hz screens to about 60, or the springs run twice as fast.
      if (now - last < 12) return;
      // The wave slows down over its last second instead of stopping dead.
      clock += (Math.min(now - last, 50) / 1000) * Math.min(1, left / 1000);
      last = now;
      draw(clock);
    };

    const wake = () => {
      woken = performance.now();
      if (!frame) frame = requestAnimationFrame(tick);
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
      pointer.x = event.clientX - box.left + 0.5;
      pointer.y = event.clientY - box.top + 0.5;
      if (visible) wake();
    };

    // A click or tap anywhere on the band sends a wave through the grid.
    const band = canvas.closest('header, footer');
    const send = (x: number, y: number) => {
      const box = canvas.getBoundingClientRect();
      waves.push({ x: x - box.left, y: y - box.top, start: performance.now() });
      wake();
    };
    const tap = (event: Event) => {
      if (still.matches || !(event instanceof PointerEvent)) return;
      send(event.clientX, event.clientY);
    };
    // So does every new word in the headline, from where it lands.
    const land = (event: Event) => {
      if (!(event instanceof AnimationEvent && event.target instanceof Element))
        return;
      if (!visible || !event.animationName.startsWith('roll-')) return;
      const box = event.target.getBoundingClientRect();
      send(box.left + box.width / 2, box.top);
    };

    const leave = () => {
      pointer.x = -9999;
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
