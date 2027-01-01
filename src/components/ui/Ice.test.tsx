import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import '@/app/globals.css';

import { Ice } from './Ice';

let isStill = false;
vi.mock('@/components/hooks/useReducedMotion', () => ({
  useReducedMotion: () => isStill,
}));

/** The ice in a scene of 1536 by 1024, half as large as the picture */
async function show() {
  const scene = () => (
    <div
      data-testid='scene'
      style={{ position: 'fixed', top: 0, left: 0, width: 1536, height: 1024 }}
    >
      <Ice />
    </div>
  );
  const { container, rerender } = render(scene());
  const pieces = [...container.querySelectorAll<HTMLElement>('[data-ice]')];
  const bySize = pieces.sort((a, b) => a.offsetWidth - b.offsetWidth);
  const update = () => rerender(scene());
  // The browser tells the ice at the same time, but in any order
  await new Promise((seen) => {
    new IntersectionObserver(seen).observe(bySize[0]);
  });
  await new Promise((done) => setTimeout(done, 0));
  return { pieces, iceberg: bySize[bySize.length - 1], update };
}

/** How far a piece is from home, in pixels */
const shift = (piece: HTMLElement) =>
  (Number.parseFloat(piece.style.translate || '0') / 100) * piece.offsetWidth;

/** A stroke of 60 pixels to the right that ends in the middle of the piece */
const stroke = (piece: HTMLElement) => {
  const { left, width, top } = piece.getBoundingClientRect();
  const middle = left + width / 2;
  for (let x = middle - 60; x <= middle; x += 10) {
    window.dispatchEvent(
      new PointerEvent('pointermove', { clientX: x, clientY: top + 5 }),
    );
  }
};

beforeEach(() => {
  isStill = false;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('gives way to the pointer, then drifts home and rests', async () => {
  let now = performance.now();
  vi.spyOn(performance, 'now').mockImplementation(() => {
    now += 40; // Faster than life
    return now;
  });
  const { pieces } = await show();
  const [floe] = pieces;
  stroke(floe);
  await vi.waitFor(() => expect(shift(floe)).toBeGreaterThan(4));
  await vi.waitFor(() => expect(shift(floe)).toBe(0), { timeout: 8000 });

  const frame = vi.spyOn(window, 'requestAnimationFrame');
  await new Promise((done) => setTimeout(done, 100));
  expect(frame).not.toHaveBeenCalled();
});

it('moves a large piece much less than a small one', async () => {
  const { pieces, iceberg } = await show();
  const [floe] = pieces;
  stroke(floe);
  stroke(iceberg);
  await vi.waitFor(() => expect(shift(iceberg)).toBeGreaterThan(0));
  await new Promise((done) => setTimeout(done, 300));
  expect(shift(iceberg)).toBeLessThan(shift(floe) / 2);
});

it('goes home at once when nobody can see it anymore', async () => {
  const { pieces } = await show();
  const [floe] = pieces;
  stroke(floe);
  await vi.waitFor(() => expect(shift(floe)).toBeGreaterThan(1));
  const scene = floe.closest<HTMLElement>('[data-testid="scene"]');
  if (scene) scene.style.top = '-2000px';
  await vi.waitFor(() => expect(shift(floe)).toBe(0), { timeout: 500 });
});

it('goes home at once when less motion is asked for', async () => {
  const { pieces, update } = await show();
  const [floe] = pieces;
  stroke(floe);
  await vi.waitFor(() => expect(shift(floe)).toBeGreaterThan(1));
  isStill = true;
  update();
  expect(shift(floe)).toBe(0);
});

it('pays no attention to the pointer while it is hidden', async () => {
  const { pieces } = await show();
  const [floe] = pieces;
  const scene = floe.closest<HTMLElement>('[data-testid="scene"]');
  if (scene) scene.style.display = 'none';
  const move = (clientX: number) =>
    window.dispatchEvent(
      new PointerEvent('pointermove', { clientX, clientY: 0 }),
    );
  // At once, when the browser has not told it yet
  const frame = vi.spyOn(window, 'requestAnimationFrame');
  move(5);
  move(0);
  expect(frame).not.toHaveBeenCalled();

  frame.mockRestore();
  await new Promise((done) => setTimeout(done, 100));
  const measure = vi.spyOn(Element.prototype, 'getBoundingClientRect');
  move(50);
  move(100);
  expect(measure).not.toHaveBeenCalled();
});

it('stays where it is when the pointer passes elsewhere', async () => {
  const { pieces } = await show();
  for (let x = 100; x < 1500; x += 20) {
    window.dispatchEvent(
      new PointerEvent('pointermove', { clientX: x, clientY: 300 }),
    );
  }
  await new Promise((done) => setTimeout(done, 100));
  expect(pieces.map(shift).every((x) => x === 0)).toBe(true);
});

it('shows, but does not move, for visitors who ask for less motion', async () => {
  isStill = true;
  const { pieces } = await show();
  expect(pieces.length).toBeGreaterThan(5);
  stroke(pieces[0]);
  await new Promise((done) => setTimeout(done, 100));
  expect(shift(pieces[0])).toBe(0);
});
