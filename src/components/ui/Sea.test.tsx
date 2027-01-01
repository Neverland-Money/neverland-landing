import { cleanup, render } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import '@/app/globals.css';

import * as ripples from '@/lib/ripples';

import { Sea } from './Sea';

vi.mock('@/lib/ripples', { spy: true });

let isStill = false;
vi.mock('@/components/hooks/useReducedMotion', () => ({
  useReducedMotion: () => isStill,
}));

const WIDTH = 600;

/** A picture with a sky, green by default, over a blue sea with light stripes */
async function show(sky = '#00ff00', width = 300, top = '0') {
  const source = document.createElement('canvas');
  source.width = width;
  source.height = 200;
  const context = source.getContext('2d');
  if (!context) throw new Error('No canvas');
  context.fillStyle = sky;
  context.fillRect(0, 0, width, 200);
  context.fillStyle = '#102060';
  context.fillRect(0, 173, width, 27);
  context.fillStyle = '#d04090';
  for (let y = 176; y < 200; y += 4) context.fillRect(0, y, width, 2);

  const picture = createRef<HTMLImageElement>();
  const { container } = render(
    <div
      style={{
        position: 'fixed',
        inset: `${top} auto auto 0`,
        width: WIDTH,
        height: 400,
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: stands in for the hero's */}
      <img
        ref={picture}
        alt=''
        srcSet={`${source.toDataURL()} ${width}w`}
        sizes='600px'
      />
      <Sea picture={picture} />
    </div>,
  );
  return container.querySelector('canvas');
}

const pixels = (canvas: HTMLCanvasElement) => {
  const copy = document.createElement('canvas');
  copy.width = canvas.width;
  copy.height = canvas.height;
  const context = copy.getContext('2d');
  context?.drawImage(canvas, 0, 0);
  return context?.getImageData(0, 0, copy.width, copy.height).data ?? [];
};
/** The canvas right after it was drawn, before the browser clears it again */
const frame = async (canvas: HTMLCanvasElement) => {
  let data: ArrayLike<number> = [];
  // Not by performance.now(), which some tests hold still
  const end = Date.now() + 10_000;
  while (!data[3]) {
    if (Date.now() > end) throw new Error('The sea was never drawn');
    // Between two frames, so that the sea has asked for the next one before
    await new Promise((done) => setTimeout(done, 5));
    await new Promise(requestAnimationFrame);
    data = pixels(canvas);
  }
  return data;
};
const difference = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / a.length;
};
beforeEach(() => {
  isStill = false;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** Moves or sets down the pointer, on the water unless told otherwise. */
const point = (
  type: string,
  clientX: number,
  clientY = 385,
  options: PointerEventInit = {},
) =>
  window.dispatchEvent(
    new PointerEvent(type, { isPrimary: true, clientX, clientY, ...options }),
  );

it('covers the sea of the picture, from the horizon down', async () => {
  const canvas = await show();
  const { top, bottom, left, width } = canvas?.getBoundingClientRect() ?? {};
  // A picture of 3 by 2 covers 600 by 400 exactly
  expect(top).toBeCloseTo((400 * 1780) / 2048, 0);
  expect([bottom, left, width].map((x) => Math.round(x ?? 0))).toEqual([
    400,
    0,
    WIDTH,
  ]);
});

it('shows no piece of the sky in the water', async () => {
  // Browsers report another size for a picture that they chose from a set
  const canvas = await show();
  if (!canvas) throw new Error('No sea');
  const data = await frame(canvas);
  // The sky has no blue at all. Waves may mirror its green, which adds to the
  // blue of the water but never replaces it
  let blue = 255;
  for (let i = 0; i < data.length; i += 4) blue = Math.min(blue, data[i + 2]);
  expect(blue).toBeGreaterThan(30);
});

it('mirrors the color of the sky on its waves', async () => {
  vi.spyOn(performance, 'now').mockReturnValue(5400);
  const greenOf = async (sky: string) => {
    const canvas = await show(sky);
    if (!canvas) throw new Error('No sea');
    const green = Array.from(await frame(canvas)).filter((_, i) => i % 4 === 1);
    cleanup();
    return green.reduce((sum, x) => sum + x, 0) / green.length;
  };
  expect(await greenOf('#00ff00')).toBeGreaterThan(
    (await greenOf('#000000')) + 0.5,
  );
});

it('moves slowly by itself', async () => {
  const canvas = await show();
  if (!canvas) throw new Error('No sea');
  const before = await frame(canvas);
  await vi.waitFor(async () =>
    expect(difference(before, await frame(canvas))).toBeGreaterThan(0.5),
  );
});

it('ripples where the pointer passes, but not above the horizon', async () => {
  const clock = vi.spyOn(performance, 'now').mockReturnValue(5400);
  const canvas = await show();
  if (!canvas) throw new Error('No sea');
  const calm = await frame(canvas);

  /** The same moment as above, but after the pointer has passed at a height */
  const passAt = async (clientY: number) => {
    clock.mockReturnValue(5000);
    for (let clientX = 240; clientX <= 360; clientX += 20) {
      point('pointermove', clientX, clientY);
    }
    clock.mockReturnValue(5400);
    await frame(canvas);
    return difference(calm, await frame(canvas));
  };
  expect(await passAt(200)).toBe(0);
  expect(await passAt(385)).toBeGreaterThan(0.3);
});

/** Waves after the pointer shows up at two places, so many ms apart */
const wavesBetween = async (pause: number, moveOn: () => void) => {
  const clock = vi.spyOn(performance, 'now').mockReturnValue(5400);
  const canvas = await show();
  if (!canvas) throw new Error('No sea');
  const calm = await frame(canvas);

  clock.mockReturnValue(5000 - pause);
  point('pointermove', 240);
  clock.mockReturnValue(5000);
  moveOn();
  clock.mockReturnValue(5400);
  await frame(canvas);
  return difference(calm, await frame(canvas));
};

it('makes waves all along a stroke', async () => {
  const waves = await wavesBetween(50, () => point('pointermove', 360));
  expect(waves).toBeGreaterThan(0);
});

it.each([
  ['after a pause', 1000, () => point('pointermove', 360)],
  [
    'when a finger is set down anew',
    50,
    () => {
      point('pointerdown', 360);
      point('pointermove', 360);
    },
  ],
  [
    'to a second finger',
    50,
    () => point('pointermove', 360, 385, { isPrimary: false }),
  ],
])('makes no waves from one stroke to the next, %s', async (_, ...stroke) => {
  expect(await wavesBetween(...stroke)).toBe(0);
});

/** Whether anything asks for another frame within a while */
const isBusy = async () => {
  const request = vi.spyOn(window, 'requestAnimationFrame');
  await new Promise((done) => setTimeout(done, 200));
  const { length } = request.mock.calls;
  request.mockRestore();
  return length > 0;
};

/** As when the browser picks a larger version of the picture */
const loadAgain = () =>
  document.querySelector('img')?.dispatchEvent(new Event('load'));

it('takes nothing from the graphics card before it comes into view', async () => {
  const ask = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
  const canvas = await show(undefined, undefined, '100vh');
  if (!canvas) throw new Error('No sea');
  await new Promise((seen) => new IntersectionObserver(seen).observe(canvas));
  expect(ask).not.toHaveBeenCalledWith('webgl', expect.anything());

  if (canvas.parentElement) canvas.parentElement.style.top = '0';
  await frame(canvas);
});

it('goes by the latest news of whether it is in view, until it leaves', async () => {
  const canvas = await show();
  if (!canvas) throw new Error('No sea');
  // Only for the observer that the sea gets once it has come into view
  let tell: ((...views: boolean[]) => void) | undefined;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(report: (entries: { isIntersecting: boolean }[]) => void) {
        tell = (...views) =>
          report(views.map((isIntersecting) => ({ isIntersecting })));
      }
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  await vi.waitFor(() => expect(tell).toBeDefined());
  tell?.(false, true);
  await frame(canvas);
  expect(await isBusy()).toBe(true);

  cleanup();
  tell?.(true); // This was still on its way
  expect(await isBusy()).toBe(false);
});

it('leaves the picture in sight when the graphics card gives up', async () => {
  const canvas = await show();
  if (!canvas) throw new Error('No sea');
  await frame(canvas);
  expect(await isBusy()).toBe(true);
  canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
  await vi.waitFor(() => expect(canvas.checkVisibility()).toBe(false));
  expect(await isBusy()).toBe(false);

  // Nor does a larger version of the picture bring it back
  const upload = vi.spyOn(WebGLRenderingContext.prototype, 'texImage2D');
  for (const times of [1, 2]) {
    loadAgain();
    await vi.waitFor(() => expect(upload).toHaveBeenCalledTimes(times));
    expect(await isBusy()).toBe(false);
    expect(canvas.checkVisibility()).toBe(false);
  }
});

it.each([
  [
    'does not fit',
    () =>
      vi
        .spyOn(WebGLRenderingContext.prototype, 'getError')
        .mockReturnValueOnce(WebGLRenderingContext.OUT_OF_MEMORY),
  ],
  [
    'is broken',
    () =>
      vi
        .spyOn(window, 'createImageBitmap')
        .mockRejectedValueOnce(new Error('broken')),
  ],
])(
  'rests when a later version of the picture %s, until one works',
  async (_name, breakIt) => {
    const canvas = await show();
    if (!canvas) throw new Error('No sea');
    await frame(canvas);
    breakIt();
    loadAgain();
    await vi.waitFor(() => expect(canvas.checkVisibility()).toBe(false));
    expect(await isBusy()).toBe(false);

    loadAgain();
    await vi.waitFor(() => expect(canvas.checkVisibility()).toBe(true));
    await frame(canvas);
    expect(await isBusy()).toBe(true);
  },
);

it('flows on when a version of the picture fails that is out of date', async () => {
  const canvas = await show();
  if (!canvas) throw new Error('No sea');
  await frame(canvas);
  let fail: (reason: Error) => void = vi.fn();
  const late = new Promise<ImageBitmap>((_, reject) => {
    fail = reject;
  });
  const upload = vi.spyOn(WebGLRenderingContext.prototype, 'texImage2D');
  vi.spyOn(window, 'createImageBitmap').mockReturnValueOnce(late);
  loadAgain();
  loadAgain();
  await vi.waitFor(() => expect(upload).toHaveBeenCalled());
  fail(new Error('broken'));
  expect(await isBusy()).toBe(true);
  expect(canvas.checkVisibility()).toBe(true);
});

it('leaves it in sight when it is too large for the graphics card', async () => {
  const gl = document.createElement('canvas').getContext('webgl');
  const canvas = await show(
    '#00ff00',
    gl?.getParameter(gl.MAX_TEXTURE_SIZE) + 1,
  );
  if (!canvas) throw new Error('No sea');
  const upload = vi.spyOn(WebGLRenderingContext.prototype, 'texImage2D');
  await vi.waitFor(() => expect(upload).toHaveBeenCalled());
  await vi.waitFor(() => expect(canvas.checkVisibility()).toBe(false));
  expect(await isBusy()).toBe(false);
});

it('frees the pictures it has cut when it goes away meanwhile', async () => {
  const cut = window.createImageBitmap.bind(window);
  const bitmaps: ImageBitmap[] = [];
  vi.spyOn(window, 'createImageBitmap').mockImplementation(
    async (...args: unknown[]) => {
      const bitmap = await Reflect.apply(cut, window, args);
      bitmaps.push(bitmap);
      if (bitmaps.length === 2) cleanup();
      return bitmap;
    },
  );
  await show();
  await vi.waitFor(() => expect(bitmaps.length).toBe(2));
  // A closed one has no size anymore
  await vi.waitFor(() =>
    expect(bitmaps.map(({ width }) => width)).toEqual([0, 0]),
  );
});

it('makes no waves before the picture is there', async () => {
  vi.spyOn(window, 'createImageBitmap').mockRejectedValue(new Error('broken'));
  const press = vi.spyOn(ripples, 'createRipples');
  const canvas = await show();
  if (!canvas) throw new Error('No sea');
  await new Promise((seen) => new IntersectionObserver(seen).observe(canvas));
  for (let clientX = 240; clientX <= 360; clientX += 20) {
    point('pointermove', clientX);
  }
  expect(press).not.toHaveBeenCalled();
});

it('leaves the picture alone for visitors who ask for less motion', async () => {
  isStill = true;
  expect(await show()).toBeNull();
});
