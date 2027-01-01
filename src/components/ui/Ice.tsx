'use client';

import { useEffect, useRef } from 'react';

import { useReducedMotion } from '@/components/hooks/useReducedMotion';

/** The size of the hero's picture, which the places below refer to */
const WIDTH = 3072;
const HEIGHT = 2048;
const SPRITE = { width: 476, height: 832 };

// Each piece with its mirror image, from the back to the front: its place in
// the picture, its size, its place in the sprite, and its waterline
const PIECES = [
  { x: 2821, y: 1750, width: 118, height: 170, u: 177, v: 528, line: 1812 },
  { x: 479, y: 1834, width: 80, height: 28, u: 361, v: 768, line: 1842 },
  { x: 1820, y: 1854, width: 116, height: 38, u: 299, v: 528, line: 1862 },
  { x: 2390, y: 1625, width: 476, height: 524, u: 0, v: 0, line: 1880 },
  { x: 1005, y: 1802, width: 173, height: 186, u: 0, v: 528, line: 1882 },
  { x: 1314, y: 1897, width: 169, height: 35, u: 188, v: 768, line: 1908 },
  { x: 2082, y: 1899, width: 184, height: 37, u: 0, v: 768, line: 1912 },
  { x: 698, y: 1923, width: 181, height: 23, u: 0, v: 809, line: 1935 },
  { x: 1496, y: 1932, width: 268, height: 46, u: 0, v: 718, line: 1950 },
  { x: 2299, y: 1939, width: 191, height: 45, u: 272, v: 718, line: 1950 },
];

/** How close the pointer has to come, in pixels of the picture */
const REACH = 25;
const MAX_SPEED = 240; // Per second

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

/** Lets the pointer push the pieces, until the function it returns is called. */
function letItDrift(scene: HTMLElement) {
  const pieces = PIECES.map((piece, i) => ({
    ...piece,
    element: scene.children[i] as HTMLElement,
    mass: 1 + (piece.width / 150) ** 2,
    shift: 0,
    speed: 0,
  }));
  let last: { x: number; y: number } | null = null;
  let isInView = false;
  let frame = 0;
  let before = 0;

  const goHome = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const piece of pieces) {
      piece.shift = 0;
      piece.speed = 0;
      piece.element.style.translate = '';
    }
  };

  const move = () => {
    const now = performance.now();
    const seconds = Math.min(0.05, (now - before) / 1000);
    before = now;
    let isMoving = false;
    for (const piece of pieces) {
      if (piece.shift === 0 && piece.speed === 0) continue;
      // The water slows it down, and a gentle current carries it home
      piece.speed -= (1.1 * piece.speed + 0.35 * piece.shift) * seconds;
      piece.shift += piece.speed * seconds;
      if (Math.abs(piece.shift) < 0.4 && Math.abs(piece.speed) < 0.4) {
        piece.shift = 0;
        piece.speed = 0;
      }
      piece.element.style.translate = percent(piece.shift, piece.width);
      isMoving ||= piece.shift !== 0;
    }
    frame = isMoving ? requestAnimationFrame(move) : 0;
  };

  const onPointerMove = ({ clientX, clientY }: PointerEvent) => {
    if (!isInView) return;
    const from = last;
    last = { x: clientX, y: clientY };
    if (!from || from.x === clientX) return;
    const rect = scene.getBoundingClientRect();
    if (clientY > rect.bottom || rect.width === 0) return;

    const scale = WIDTH / rect.width;
    const x = (clientX - rect.left) * scale;
    const y = (clientY - rect.top) * scale;
    // Capped, as a pointer that comes back to the page seems to jump
    const moved = Math.max(-80, Math.min(80, (clientX - from.x) * scale));
    for (const piece of pieces) {
      const along = x - piece.x - piece.shift;
      if (along < -REACH || along > piece.width + REACH) continue;
      if (y < piece.y - REACH || y > piece.line + REACH) continue;
      const push = (moved * 1.6) / piece.mass;
      const speed = piece.speed + push;
      piece.speed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));
      if (frame) continue;
      before = performance.now();
      frame = requestAnimationFrame(move);
    }
  };

  // Out of sight, also when winter is turned off, nobody would see it drift
  const inView = new IntersectionObserver((news) => {
    isInView = news[news.length - 1].isIntersecting;
    last = null;
    if (!isInView) goHome();
  });
  inView.observe(scene);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  return () => {
    inView.disconnect();
    goHome();
    window.removeEventListener('pointermove', onPointerMove);
  };
}

/**
 * Ice on the sea of the hero's picture. It bobs in CSS alone, and only takes
 * scripts from the moment the pointer pushes it until it has drifted home. The
 * parent has to have the place and the size of the whole picture.
 */
export function Ice({ className = '' }: { className?: string }) {
  const scene = useRef<HTMLDivElement>(null);
  const isStill = useReducedMotion();

  useEffect(() => {
    if (isStill || !scene.current) return;
    return letItDrift(scene.current);
  }, [isStill]);

  return (
    <div
      ref={scene}
      aria-hidden='true'
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {PIECES.map(({ x, y, width, height, u, v }, i) => (
        <div
          key={x}
          data-ice
          className='animate-bob absolute bg-[url(/assets/images/hero/ice.webp)] motion-reduce:animate-none'
          style={{
            left: percent(x, WIDTH),
            top: percent(y, HEIGHT),
            width: percent(width, WIDTH),
            height: percent(height, HEIGHT),
            backgroundSize: `${percent(SPRITE.width, width)} ${percent(SPRITE.height, height)}`,
            backgroundPosition: `${percent(u, SPRITE.width - width || 1)} ${percent(v, SPRITE.height - height)}`,
            animationDelay: `${i * -1.7}s`,
          }}
        />
      ))}
    </div>
  );
}
