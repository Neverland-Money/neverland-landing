import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { PixieDust } from './PixieDust';

let isStill = false;
vi.mock('@/components/hooks/useReducedMotion', () => ({
  useReducedMotion: () => isStill,
}));

/** Every grain drawn so far */
let grains: { x: number; y: number }[] = [];

const moveTo = (clientX: number, pointerType = 'mouse') =>
  window.dispatchEvent(
    new PointerEvent('pointermove', { clientX, clientY: 200, pointerType }),
  );
const move = (pointerType?: string) => {
  for (let x = 100; x <= 300; x += 20) moveTo(x, pointerType);
};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

beforeEach(() => {
  isStill = false;
  grains = [];
  const { arc } = CanvasRenderingContext2D.prototype;
  vi.spyOn(CanvasRenderingContext2D.prototype, 'arc').mockImplementation(
    function (this: CanvasRenderingContext2D, x, y, ...rest) {
      grains.push({ x, y });
      arc.call(this, x, y, ...rest);
    },
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('trails dust along the way of the mouse', async () => {
  render(<PixieDust />);
  move();
  await vi.waitFor(() => expect(grains.length).toBeGreaterThan(10));
  for (const { x, y } of grains) {
    expect(x).toBeGreaterThan(20);
    expect(x).toBeLessThan(380);
    expect(Math.abs(y - 200)).toBeLessThan(80);
  }
});

it.each([
  ['draws its trail along a quick move', 0, true],
  ['draws none to where the mouse comes back to the page', 300, false],
])('%s', async (_, pause, hasTrail) => {
  render(<PixieDust />);
  moveTo(0);
  if (pause) await wait(pause);
  moveTo(600);
  await wait(100);
  const between = grains.filter(({ x }) => x > 100 && x < 500);
  expect(grains.length).toBeGreaterThan(0);
  expect(between.length > 0).toBe(hasTrail);
});

it('rests once the dust has settled', async () => {
  render(<PixieDust />);
  move();
  await vi.waitFor(() => expect(grains.length).toBeGreaterThan(10));
  // For as long as that takes, as a busy computer draws fewer frames
  const frame = vi.spyOn(window, 'requestAnimationFrame');
  await vi.waitFor(
    async () => {
      grains = [];
      frame.mockClear();
      await wait(200);
      expect(grains).toHaveLength(0);
      expect(frame).not.toHaveBeenCalled();
    },
    { timeout: 10_000 },
  );
});

it('leaves touches alone', async () => {
  render(<PixieDust />);
  move('touch');
  await wait(200);
  expect(grains).toHaveLength(0);
});

it('shows nothing to visitors who ask for less motion', () => {
  isStill = true;
  const { container } = render(<PixieDust />);
  expect(container.childElementCount).toBe(0);
});
