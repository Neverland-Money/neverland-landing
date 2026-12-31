import { act, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { Snow } from './Snow';

const LEFT = 40;
const TOP = 200;

/** The snowballs in the last frame, which are drawn with a gradient each */
let balls: { x: number; y: number; r: number }[] = [];

const nextFrames = async (count = 3) => {
  for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame);
};

/** Shows snow on one ledge and waits until it can be brushed. */
async function startSnow(position: 'fixed' | 'absolute' = 'fixed') {
  const { container } = render(
    <div style={{ height: 4000 }}>
      <div
        data-snow-ledge
        className={position}
        style={{ position, left: LEFT, top: TOP, width: 300, height: 60 }}
      />
      <Snow />
    </div>,
  );
  const canvas = container.querySelector('canvas');
  await new Promise((done) => setTimeout(done, 500));
  await nextFrames();
  return canvas;
}

const point = (type: string, x: number, options: PointerEventInit = {}) =>
  window.dispatchEvent(
    new PointerEvent(type, {
      isPrimary: true,
      pointerId: 1,
      clientX: LEFT + x,
      clientY: TOP - 3,
      ...options,
    }),
  );

const stroke = (from: number, to: number, options?: PointerEventInit) => {
  for (let x = from; x <= to; x += 5) point('pointermove', x, options);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 7, 12, 0) });
  balls = [];
  const { clearRect, createRadialGradient } =
    CanvasRenderingContext2D.prototype;
  vi.spyOn(CanvasRenderingContext2D.prototype, 'clearRect').mockImplementation(
    function (this: CanvasRenderingContext2D, ...box) {
      balls = [];
      clearRect.apply(this, box);
    },
  );
  vi.spyOn(
    CanvasRenderingContext2D.prototype,
    'createRadialGradient',
  ).mockImplementation(function (this: CanvasRenderingContext2D, ...circles) {
    balls.push({ x: circles[3], y: circles[4], r: circles[5] });
    return createRadialGradient.apply(this, circles);
  });
});

afterEach(() => {
  window.scrollTo(0, 0);
  // The phase outlives a test, and only the end of the season clears it.
  vi.setSystemTime(new Date(2028, 0, 1));
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('rolls a ball that stays with a fixed ledge while the page scrolls', async () => {
  await startSnow('fixed');
  stroke(40, 160);
  await nextFrames(1);
  const [before] = balls;
  expect(before.r).toBeGreaterThan(4);

  window.scrollTo(0, 60);
  await nextFrames();
  expect(balls[0].y).toBeCloseTo(before.y, 0);
});

it('rolls a ball that moves along with a ledge on the page', async () => {
  await startSnow('absolute');
  stroke(40, 160);
  await nextFrames(1);
  const [before] = balls;

  window.scrollTo(0, 60);
  await nextFrames();
  expect(balls[0].y).toBeCloseTo(before.y - 60, 0);
});

it('leaves the ball with the first of two fingers', async () => {
  await startSnow();
  stroke(40, 120);
  stroke(230, 260, { isPrimary: false, pointerId: 2 });
  await nextFrames(1);
  expect(balls).toHaveLength(1);
  expect(balls[0].x).toBeLessThan(LEFT + 150);
});

it('does not join two touches into one stroke', async () => {
  await startSnow();
  point('pointerdown', 40);
  stroke(40, 45);
  // Some browsers use the same id again for the next touch
  point('pointerdown', 250);
  stroke(250, 255);
  await nextFrames(1);
  // A stroke across the ledge would gather a far bigger ball
  for (const { r } of balls) expect(r).toBeLessThan(10);
});

it('marks the page for brushing only while snow falls', async () => {
  const canvas = await startSnow();
  expect(canvas?.dataset.snowing).toBe('');

  vi.setSystemTime(new Date(2027, 0, 8));
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await waitFor(() =>
    expect(document.querySelector('[data-snowing]')).toBeNull(),
  );
});

it.each(['reduced motion', 'no canvas'])(
  'stays off with %s',
  async (reason) => {
    if (reason === 'no canvas') {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    } else {
      vi.spyOn(window, 'matchMedia').mockReturnValue(
        Object.assign(new EventTarget(), { matches: true }) as MediaQueryList,
      );
    }
    const canvas = await startSnow();
    expect(canvas).not.toBeNull();
    expect(canvas?.dataset.snowing).toBeUndefined();
  },
);
