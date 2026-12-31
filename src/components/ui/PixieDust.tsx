'use client';

import { useEffect, useRef } from 'react';

import { useReducedMotion } from '@/components/hooks/useReducedMotion';

const COLORS = ['#c2a146', '#ecd48f', '#f5edd9'];
const MAX_GRAINS = 220;
/** From the tip of the pointer to its tail */
const TAIL = { x: 4, y: 7 };
/** How long some dust still falls off a mouse at rest, in milliseconds */
const LINGER = 650;
/** After this long without a move, the way between two points is unknown */
const PAUSE = 200;
const FRAME = 1000 / 60;

type Grain = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: string;
  r: number;
  twinkle: number;
  phase: number;
  swirlX: number;
  swirlY: number;
  fade: number;
  shine: number;
};

const between = (min: number, max: number) => min + Math.random() * (max - min);
const side = () => (Math.random() < 0.5 ? -1 : 1);
/** From -1 to 1, mostly near 0 */
const nearZero = () => Math.random() - Math.random();

/** Runs the dust until the function it returns is called. */
function scatterDust(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;

  let grains: Grain[] = [];
  let last: { x: number; y: number } | null = null;
  let direction = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
  let movedAt = 0;
  let frame = 0;
  let before = 0;
  /** Only the first move of a mouse takes the memory for a whole screen */
  let isSized = false;

  const resize = () => {
    const density = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.floor(window.innerWidth * density);
    canvas.height = Math.floor(window.innerHeight * density);
    context.scale(density, density);
    isSized = true;
  };

  /** Puts dust beside a point of the way, and some pixels behind it. */
  const drop = (
    x: number,
    y: number,
    aside: number,
    behind: number,
    speed: number,
  ) => {
    const { x: dx, y: dy } = direction;
    const count = Math.random() < speed * 0.5 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const drift = between(-0.15, 0.15);
      const trail = 0.02 + 0.05 * speed;
      const swirl = between(0.004, 0.008);
      grains.push({
        x: x - dy * aside - dx * behind,
        y: y + dx * aside - dy * behind,
        vx: between(-1, 1) * (0.12 + 0.35 * speed) - dy * drift - dx * trail,
        vy: between(0.06, 0.12) + 0.18 * speed + dx * drift - dy * trail,
        age: 0,
        life: between(700, 1400),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        r: between(0.5, 1.2),
        twinkle: between(4, 9),
        phase: between(0, Math.PI * 2),
        swirlX: -dy * side() * swirl,
        swirlY: dx * side() * swirl,
        fade: between(0.45, 0.85),
        shine: between(0.16, 0.22),
      });
    }
    grains = grains.slice(-MAX_GRAINS);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const to = { x: event.clientX + TAIL.x, y: event.clientY + TAIL.y };
    const now = performance.now();
    // It may come from anywhere then, like from outside the window
    const from = last && now - movedAt < PAUSE ? last : to;
    last = to;
    movedAt = now;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 0) direction = { x: dx / distance, y: dy / distance };

    // A faster mouse scatters more dust, and wider
    const speed = Math.min(1, distance / 30);
    const spread = Math.min(38, 8 + distance * 0.6);
    const steps = Math.min(10, Math.floor(distance / 6 + between(0, 1.3)));
    for (let i = 0; i <= steps; i++) {
      const share = steps ? i / steps : 1;
      const x = from.x + dx * share;
      const y = from.y + dy * share;
      const behind = between(0, 4 + 16 * speed);
      if (Math.random() < 0.9 - 0.4 * share + between(-0.1, 0.1)) {
        drop(x, y, nearZero() * spread, behind, speed);
      }
      if (Math.random() < 0.25 * speed) {
        const further = behind + 6 + between(0, 18 * speed);
        drop(x, y, between(-0.3, 0.3) * spread, further, speed * 0.8);
      }
    }
    if (!frame) {
      if (!isSized) resize();
      before = movedAt;
      frame = requestAnimationFrame(tick);
    }
  };

  const tick = () => {
    const now = performance.now();
    // A tab in the background gets no frames, and goes on where it was
    const elapsed = Math.min(100, now - before);
    const steps = elapsed / FRAME;
    before = now;

    const rest = 1 - (now - movedAt) / LINGER;
    if (last && rest > 0 && Math.random() < 0.25 * rest * steps) {
      const spread = 10 * rest + between(0, 6);
      const behind = between(0, 6 * rest);
      drop(last.x, last.y, nearZero() * spread, behind, 0.2 * rest);
    }

    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    grains = grains.filter((grain) => {
      grain.age += elapsed;
      return grain.age < grain.life;
    });
    for (const grain of grains) {
      const turn = (grain.age / 1000) * grain.twinkle + grain.phase;
      const friction = 0.985 ** steps;
      const pull = 0.003 + grain.swirlY * Math.cos(turn);
      grain.vx = grain.vx * friction + grain.swirlX * Math.sin(turn) * steps;
      grain.vy = grain.vy * friction + pull * steps;
      grain.x += grain.vx * steps;
      grain.y += grain.vy * steps;

      const left = 1 - grain.age / grain.life;
      const flicker = 0.5 + 0.25 * Math.sin(turn) * (1 + left);
      const alpha = left ** grain.fade * grain.shine * flicker;
      context.fillStyle = grain.color;
      for (const [radius, opacity] of [
        [grain.r + 1.2, alpha * 0.22], // A soft glow
        [grain.r * (0.15 + 0.85 * left), alpha],
      ]) {
        context.globalAlpha = opacity;
        context.beginPath();
        context.arc(grain.x, grain.y, radius, 0, Math.PI * 2);
        context.fill();
      }
    }
    const isOver = grains.length === 0 && rest <= 0;
    frame = isOver ? 0 : requestAnimationFrame(tick);
  };

  const onResize = () => {
    if (isSized) resize();
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
  };
}

/** Gold dust that trails behind the mouse, like in the app. */
export function PixieDust() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const isStill = useReducedMotion();

  useEffect(() => {
    if (isStill || !canvas.current) return;
    return scatterDust(canvas.current);
  }, [isStill]);

  if (isStill) return null;
  return (
    <canvas
      ref={canvas}
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 z-100 size-full'
    />
  );
}
