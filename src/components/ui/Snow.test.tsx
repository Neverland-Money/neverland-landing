import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import '@/app/globals.css';

import { toggleWinter } from '@/lib/winter';

import { Snow } from './Snow';

const LEFT = 40;
const TOP = 200;

/** The snowballs in the last frame, which are drawn with a gradient each */
let balls: {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  r: number;
}[] = [];

/** The last pile of snow drawn: where, how opaque, and its share of the ledge */
let pile: {
  canvas: HTMLCanvasElement;
  top: number;
  opacity: number;
  covered: number;
  /** The snow's height over the top of the ledge, from left to right */
  heights: number[];
};
/** The heights of the curve being drawn, which only piles have */
let curve: number[] = [];

/** How many grains of powder were drawn, which only they are in pure white */
let grains = 0;

const nextFrames = async (count = 3) => {
  for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame);
};

/** Shows snow on one ledge and waits until it can be brushed. */
async function startSnow(
  position: 'fixed' | 'absolute' = 'fixed',
  width = 300,
) {
  const { container } = render(
    <div style={{ height: 4000 }}>
      <div
        data-snow-ledge
        className={position}
        style={{ position, left: LEFT, top: TOP, width, height: 60 }}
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
  localStorage.clear();
  balls = [];
  grains = 0;
  const {
    arc,
    beginPath,
    clearRect,
    createLinearGradient,
    createRadialGradient,
    quadraticCurveTo,
  } = CanvasRenderingContext2D.prototype;
  vi.spyOn(CanvasRenderingContext2D.prototype, 'arc').mockImplementation(
    function (this: CanvasRenderingContext2D, ...circle) {
      if (this.fillStyle === '#ffffff') grains++;
      arc.apply(this, circle);
    },
  );
  vi.spyOn(CanvasRenderingContext2D.prototype, 'beginPath').mockImplementation(
    function (this: CanvasRenderingContext2D) {
      curve = [];
      beginPath.apply(this);
    },
  );
  vi.spyOn(
    CanvasRenderingContext2D.prototype,
    'quadraticCurveTo',
  ).mockImplementation(function (this: CanvasRenderingContext2D, ...points) {
    curve.push(points[1]);
    quadraticCurveTo.apply(this, points);
  });
  vi.spyOn(CanvasRenderingContext2D.prototype, 'clearRect').mockImplementation(
    function (this: CanvasRenderingContext2D, ...box) {
      balls = balls.filter(({ canvas }) => canvas !== this.canvas);
      clearRect.apply(this, box);
    },
  );
  vi.spyOn(
    CanvasRenderingContext2D.prototype,
    'createRadialGradient',
  ).mockImplementation(function (this: CanvasRenderingContext2D, ...circles) {
    balls.push({
      canvas: this.canvas,
      x: circles[3],
      y: circles[4],
      r: circles[5],
    });
    return createRadialGradient.apply(this, circles);
  });
  vi.spyOn(
    CanvasRenderingContext2D.prototype,
    'createLinearGradient',
  ).mockImplementation(function (this: CanvasRenderingContext2D, ...line) {
    // The gradient of a pile ends at the top of the element under it
    const { y } = this.getTransform().transformPoint({ x: 0, y: line[3] });
    pile = {
      canvas: this.canvas,
      top: (y * this.canvas.clientHeight) / this.canvas.height,
      opacity: this.globalAlpha,
      heights: curve.map((top) => line[3] - top),
      covered: curve.filter((top) => line[3] - top > 0.1).length / curve.length,
    };
    return createLinearGradient.apply(this, line);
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

it.each(['absolute', 'fixed'] as const)(
  'keeps snow on its %s ledge while the page scrolls',
  async (position) => {
    await startSnow(position);
    const ledge = document.querySelector('[data-snow-ledge]');
    const gap = () =>
      pile.canvas.getBoundingClientRect().top +
      pile.top -
      (ledge?.getBoundingClientRect().top ?? 0);
    expect(gap()).toBeCloseTo(0, 0);

    // Browsers scroll first and draw later, so no frame may be needed
    window.scrollTo(0, 60);
    expect(gap()).toBeCloseTo(0, 0);

    window.scrollTo(0, 2500); // Far past the canvas
    await nextFrames();
    window.scrollTo(0, 30);
    await nextFrames();
    expect(gap()).toBeCloseTo(0, 0);
  },
);

it('fades the snow with the button that it lies on', async () => {
  await startSnow('fixed');
  await vi.waitFor(() => expect(pile.opacity).toBeGreaterThan(0.5));

  const ledge = document.querySelector<HTMLElement>('[data-snow-ledge]');
  if (ledge) ledge.style.opacity = '0.25';
  await nextFrames();
  expect(pile.opacity).toBeGreaterThan(0);
  expect(pile.opacity).toBeLessThanOrEqual(0.25);
});

it('rolls a bigger ball where there is more snow', async () => {
  await startSnow('fixed', 300);
  stroke(20, 250);
  await nextFrames(1);
  const [small] = balls;
  cleanup();
  balls = [];

  await startSnow('fixed', 1200);
  stroke(20, 1100);
  await nextFrames(1);
  expect(balls[0].r).toBeGreaterThan(small.r * 1.5);
});

it('makes a ball as big as all the snow it has gathered', async () => {
  // No new snow meanwhile, with all flakes falling beside the ledge
  vi.spyOn(Math, 'random').mockReturnValue(0.999);
  await startSnow();
  await nextFrames(2);
  const snowLeft = () => pile.heights.reduce((sum, x) => sum + x, 0) * 3;
  const before = snowLeft();
  stroke(20, 200);
  await nextFrames(1);
  const gathered = before - snowLeft();
  expect(balls[0].r).toBeCloseTo(Math.sqrt(gathered / Math.PI) * 0.9, 1);
});

it('picks up the snow under a big ball, not only at the pointer', async () => {
  await startSnow('fixed', 1200);
  stroke(20, 900);
  await nextFrames(1);
  const [ball] = balls;
  expect(ball.r).toBeGreaterThan(25);
  const column = Math.round((ball.x - LEFT) / 3);
  expect(pile.heights[column]).toBeLessThan(1);
});

it('makes a heap where a ball lands, which can be rolled up again', async () => {
  await startSnow();
  const upper = document.querySelector<HTMLElement>('[data-snow-ledge]');
  const lower = upper?.cloneNode() as HTMLElement;
  // Its left part lies to the right of the upper one
  lower.style.left = `${LEFT + 200}px`;
  lower.style.top = `${TOP + 250}px`;
  upper?.after(lower);
  await new Promise((done) => setTimeout(done, 500));
  expect(Math.max(...pile.heights)).toBeLessThan(11);

  stroke(20, 250);
  await nextFrames(1);
  expect(balls).toHaveLength(1);
  await vi.waitFor(() => expect(balls).toHaveLength(0), { timeout: 3000 });
  await nextFrames(10);
  expect(Math.max(...pile.heights)).toBeGreaterThan(20);

  // Along the edge, so below the surface of the heap
  for (let x = 10; x <= 280; x += 5) {
    point('pointermove', 200 + x, { clientY: TOP + 247 });
  }
  await nextFrames(1);
  expect(Math.max(...pile.heights.slice(0, 60))).toBeLessThan(6);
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

it('sheds its snow once it is no longer a ledge', async () => {
  await startSnow();
  await nextFrames();
  expect(balls).toHaveLength(0);

  document
    .querySelector('[data-snow-ledge]')
    ?.removeAttribute('data-snow-ledge');
  await nextFrames();
  expect(balls.length).toBeGreaterThan(3);

  // Nothing is left on it to brush
  balls = [];
  await new Promise((done) => setTimeout(done, 1200));
  stroke(40, 160);
  await nextFrames(1);
  expect(balls).toHaveLength(0);
});

it('sheds it even in a frame that also looks for new ledges', async () => {
  await startSnow();
  document
    .querySelector('[data-snow-ledge]')
    ?.removeAttribute('data-snow-ledge');
  // Longer than the pause between two searches, so the next frame has one
  const end = performance.now() + 450;
  while (performance.now() < end) {
    // Hold up the next frame
  }
  await nextFrames();
  expect(balls.length).toBeGreaterThan(3);
});

it('sheds the snow on a pressed button, not on the card around it', async () => {
  await startSnow();
  const ledge = document.querySelector<HTMLElement>('[data-snow-ledge]');
  const inner = document.createElement('button');
  ledge?.append(inner);
  inner.click();
  await nextFrames();
  expect(balls).toHaveLength(0);
  expect(pile.covered).toBeGreaterThan(0.9);

  // The ledge may be the button itself or, as here, a part of it
  const outer = document.createElement('button');
  ledge?.replaceWith(outer);
  if (ledge) outer.append(ledge);
  // It falls on the way down, before the release makes it a click
  outer.dispatchEvent(
    new PointerEvent('pointerdown', { isPrimary: true, bubbles: true }),
  );
  await nextFrames();
  expect(balls.length).toBeGreaterThan(3);
  expect(pile.covered).toBeLessThan(0.4); // Only what has landed since
});

it('sheds the snow on a button that the keyboard clicks', async () => {
  await startSnow();
  const ledge = document.querySelector<HTMLElement>('[data-snow-ledge]');
  const button = document.createElement('button');
  ledge?.replaceWith(button);
  if (ledge) button.append(ledge);
  button.click();
  await nextFrames();
  expect(balls.length).toBeGreaterThan(3);
});

it('draws the snow on the page again when it changes, not on every frame', async () => {
  await startSnow('absolute');
  const ground = document.querySelectorAll('canvas')[1];
  const { clearRect } = CanvasRenderingContext2D.prototype;
  const drawnIn = async (frames: number, act: (frame: number) => void) => {
    vi.mocked(clearRect).mockClear();
    for (let i = 1; i <= frames; i++) {
      act(i);
      await nextFrames(1);
    }
    const contexts = vi.mocked(clearRect).mock
      .contexts as CanvasRenderingContext2D[];
    return contexts.filter(({ canvas }) => canvas === ground).length;
  };
  // Once it has faded in, scrolling moves it along with the page
  await waitFor(
    async () =>
      expect(
        await drawnIn(20, (i) => window.scrollTo(0, (i % 10) * 8)),
      ).toBeLessThan(10),
    { timeout: 5000 },
  );
  window.scrollTo(0, 0);
  await nextFrames();
  expect(
    await drawnIn(10, (i) => stroke(i * 10, i * 10 + 10)),
  ).toBeGreaterThanOrEqual(9);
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

it('lets all snow fall when winter is turned off, and then rests', async () => {
  const canvas = await startSnow();
  act(toggleWinter);
  expect(canvas?.dataset.snowing).toBeUndefined();
  await nextFrames();
  expect(balls.length).toBeGreaterThan(3);
  expect(grains).toBeGreaterThan(20);

  // Once all has landed, nothing is drawn and the canvases take no memory
  await waitFor(() => expect(canvas?.width).toBe(0), { timeout: 5000 });
  vi.mocked(CanvasRenderingContext2D.prototype.clearRect).mockClear();
  await nextFrames();
  expect(CanvasRenderingContext2D.prototype.clearRect).not.toHaveBeenCalled();

  act(toggleWinter);
  expect(canvas?.dataset.snowing).toBe('');
  expect(canvas?.width).toBeGreaterThan(0);
});

it('snows on when winter comes back while its snow still falls', async () => {
  const canvas = await startSnow();
  act(toggleWinter);
  await nextFrames();
  act(toggleWinter);
  await new Promise((done) => setTimeout(done, 2500));
  expect(canvas?.dataset.snowing).toBe('');
  expect(canvas?.width).toBeGreaterThan(0);
  expect(pile.covered).toBeGreaterThan(0.9);
});

it.each(['less motion', 'another page'])(
  'stops at once for %s, even while its last snow falls',
  async (reason) => {
    const query = Object.assign(new EventTarget(), { matches: false });
    vi.spyOn(window, 'matchMedia').mockReturnValue(query as MediaQueryList);
    const canvas = await startSnow();
    act(toggleWinter);
    await nextFrames();
    expect(canvas?.width).toBeGreaterThan(0);

    if (reason === 'another page') {
      cleanup();
    } else {
      query.matches = true;
      act(() => {
        query.dispatchEvent(new Event('change'));
      });
    }
    expect(canvas?.width).toBe(0);
  },
);

it('shows nothing of the snow that falls below the screen', async () => {
  await startSnow();
  const ledge = document.querySelector<HTMLElement>('[data-snow-ledge]');
  if (ledge) ledge.style.top = `${window.innerHeight + 30}px`;
  await nextFrames();
  act(toggleWinter);
  await nextFrames(10);
  expect(balls).toHaveLength(0);
  expect(grains).toBe(0);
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
