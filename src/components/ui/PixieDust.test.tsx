import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { PixieDust } from './PixieDust';

let isStill = false;
vi.mock('@/components/hooks/useReducedMotion', () => ({
  useReducedMotion: () => isStill,
}));

/** Every grain drawn so far */
let grains: { x: number; y: number }[] = [];

const move = (pointerType = 'mouse') => {
  for (let x = 100; x <= 300; x += 20) {
    window.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: x,
        clientY: 200,
        pointerType,
      }),
    );
  }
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
