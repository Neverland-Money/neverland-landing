'use client';

import { type RefObject, useCallback, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';

import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import {
  CALM_AFTER,
  createRipples,
  HORIZON_SCALE,
  pressWater,
  type Ripples,
  STEPS,
  slopesOf,
  stepRipples,
} from '@/lib/ripples';

/** Where the sea begins in the hero's picture, and the size of that picture */
const HORIZON = 1780;
const WIDTH = 3072;
const HEIGHT = 2048;
const DEPTH = HEIGHT - HORIZON;

/** How much of the sky above the horizon the waves can mirror */
const SKY = 40;

/** Half of the usual 60 frames per second are plenty for slow water */
const FRAME = 30; // Milliseconds, a little under two frames
/** But not for the quicker waves that the pointer makes */
const STIRRED_FRAME = 14;

const VERTEX = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = vec2(corner.x + 1.0, 1.0 - corner.y) * 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

// Moves the painted sea about and lights its waves. Everything is in pixels of
// the picture, down from the horizon, and grows with that distance: near waves
// look larger.
const FRAGMENT = `
precision highp float;
varying vec2 at;
uniform sampler2D picture;
uniform sampler2D ripples; // Slopes of the waves that the pointer makes
uniform float time;

const vec2 SIZE = vec2(${WIDTH}.0, ${DEPTH}.0);

// The picture at a place on the sea, or in the sky if that is above 0
vec3 painted(vec2 p) {
  return texture2D(picture, vec2(p.x, p.y + ${SKY}.0) / vec2(SIZE.x, SIZE.y + ${SKY}.0)).rgb;
}

float random(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}

// A smooth surface with random hills: its two slopes, then its height
vec3 surface(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 ease = f * f * (3.0 - 2.0 * f);
  float a = random(i);
  float b = random(i + vec2(1.0, 0.0)) - a;
  float c = random(i + vec2(0.0, 1.0)) - a;
  float d = random(i + vec2(1.0, 1.0)) - a - b - c;
  return vec3(
    6.0 * f * (1.0 - f) * (vec2(b, c) + d * ease.yx),
    a + b * ease.x + c * ease.y + d * ease.x * ease.y - 0.5
  );
}

void main() {
  vec2 p = at * SIZE;
  float near = p.y / SIZE.y;
  float fade = smoothstep(0.0, 0.12, near); // None right at the horizon

  // Waves of three sizes cross each other while they roll toward the viewer,
  // higher and lower with a slow swell
  float scale = p.y + ${HORIZON_SCALE}.0;
  vec2 plane = vec2((p.x - SIZE.x * 0.5) / scale, 13.0 * log(scale));
  vec3 large = surface(plane * vec2(0.45, 0.6) + time * vec2(0.08, -0.36));
  vec3 small = surface(plane * vec2(1.2, 1.7) + vec2(7.0, 3.0)
    + time * vec2(-0.2, -0.7) + large.z * 0.7);
  vec3 fine = surface(plane * vec2(2.9, 3.9) + vec2(2.0, 9.0)
    + time * vec2(0.4, -1.1) + small.z * 0.9);
  float swell = surface(plane * vec2(0.2, 0.28) + vec2(5.0, 1.0)
    + time * vec2(-0.05, -0.2)).z;
  vec2 slope = (large.xy * 0.5 + small.xy * 0.42 + fine.xy * 0.24)
    * (1.0 + swell * 1.3);

  // The pointer's waves ride on them, which bends and breaks those too
  vec2 bent = at + slope * vec2(0.006, 0.05) * near;
  vec2 stirred = (texture2D(ripples, bent).ra - 128.0 / 255.0) * 2.0;
  slope += stirred * vec2(0.9, 1.3);

  // The reflections in the picture move with the slopes, and less and less
  // toward the horizon, so that nothing from above it gets into the water
  vec2 from = p + slope * vec2(34.0, 24.0) * near;
  vec3 color = painted(from);
  color *= 1.0 - (slope.y * 0.42 - swell * 0.5) * fade;

  // Crests that lean back mirror the sky right over the horizon
  vec3 sky = painted(vec2(from.x + slope.x * 60.0 * near, -8.0 - 20.0 * near));
  float crest = smoothstep(0.26, 0.9, -slope.y) * fade;
  color += sky * crest * mix(1.0, 0.6, near);
  // Steeper ones, which only the pointer makes, reach the blue higher up
  float steep = smoothstep(0.08, 0.6, -stirred.y) * fade
    * smoothstep(-0.28, 0.4, small.z + fine.z * 0.9);
  color += (sky * 0.5 + vec3(0.07, 0.12, 0.36)) * steep;
  gl_FragColor = vec4(color, 1.0);
}`;

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!program || !shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Runs the sea until the function it returns is called. */
function letItFlow(canvas: HTMLCanvasElement, picture: HTMLImageElement) {
  const gl = canvas.getContext('webgl', {
    antialias: false,
    // Without a graphics card, moving water would slow the whole page down
    failIfMajorPerformanceCaveat: true,
  });
  const program = gl && createProgram(gl);
  if (!gl || !program) return;

  // biome-ignore lint/correctness/useHookAtTopLevel: WebGL's, not a React hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  // One triangle that covers the canvas
  const corners = new Float32Array([-1, -1, 3, -1, -1, 3]);
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const timeUniform = gl.getUniformLocation(program, 'time');
  // One texture for the picture, and one for the slopes of the stirred water,
  // which is calm at first
  for (const [unit, name] of ['picture', 'ripples'].entries()) {
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
  const showRipples = (
    width: number,
    height: number,
    slopes: ArrayBufferView,
  ) =>
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE_ALPHA,
      width,
      height,
      0,
      gl.LUMINANCE_ALPHA,
      gl.UNSIGNED_BYTE,
      slopes,
    );
  showRipples(1, 1, new Uint8Array([128, 128]));

  // Only while the water is stirred: when that began, and the steps since then
  let stirred: { water: Ripples; from: number; steps: number } | null = null;
  let pressedAt = 0;
  let last: { x: number; y: number; time: number } | null = null;
  let loads = 0;
  let isLoaded = false;
  let isInView = false;
  let isStopped = false;
  let frame = 0;
  let drawnAt = 0;

  const ripple = (now: number) => {
    if (!stirred) return;
    if (now - pressedAt > CALM_AFTER) {
      stirred = null;
      showRipples(1, 1, new Uint8Array([128, 128]));
      return;
    }
    const due = Math.floor((now - stirred.from) * STEPS);
    // After a pause, the waves go on from where they were
    for (let i = Math.max(stirred.steps, due - 5); i < due; i++) {
      stepRipples(stirred.water);
    }
    stirred.steps = due;
    const { columns, rows } = stirred.water;
    showRipples(columns, rows, slopesOf(stirred.water));
  };

  const draw = (frameAt: number) => {
    frame = requestAnimationFrame(draw);
    if (frameAt - drawnAt < (stirred ? STIRRED_FRAME : FRAME)) return;
    drawnAt = frameAt;
    const now = performance.now() / 1000;
    ripple(now);
    // Starts over once an hour, before the numbers get too large to be exact
    gl.uniform1f(timeUniform, now % 3600);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    if (isStopped || !isLoaded || !isInView) return;
    frame = requestAnimationFrame(draw);
  };

  // The graphics card can drop a page's canvas at any time, or refuse a picture
  // that is too large. Then the still one shows again, and everything rests.
  const setLoaded = (isReady: boolean) => {
    isLoaded = isReady;
    canvas.style.display = isReady ? '' : 'none';
    run();
  };
  const giveUp = () => setLoaded(false);

  const load = async () => {
    loads += 1;
    const turn = loads;
    const isOver = () => isStopped || turn !== loads;
    let whole: ImageBitmap | undefined;
    let sea: ImageBitmap | undefined;
    try {
      // The picture's own size, which `naturalWidth` is not with a `srcset`
      whole = await createImageBitmap(picture);
      if (isOver()) return;
      const { width, height } = whole;
      const top = Math.round((height * (HORIZON - SKY)) / HEIGHT);
      sea = await createImageBitmap(whole, 0, top, width, height - top);
      if (isOver()) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sea);
      gl.activeTexture(gl.TEXTURE1);
      // It reports a lost canvas only once
      setLoaded(gl.getError() === gl.NO_ERROR && !gl.isContextLost());
    } catch {
      if (!isOver()) giveUp();
    } finally {
      whole?.close();
      sea?.close();
    }
  };

  const resize = () => {
    const density = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    // Which can be smaller than what a very large screen asks for
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  };

  /** A new touch starts its own stroke, wherever the last one ended. */
  const onPointerDown = ({ isPrimary }: PointerEvent) => {
    if (isPrimary) last = null;
  };

  const onPointerMove = ({ clientX, clientY, isPrimary }: PointerEvent) => {
    // Only the first finger stirs, or waves would run from one to the other
    if (!isInView || !isLoaded || !isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    const scale = WIDTH / rect.width;
    const x = (clientX - rect.left) * scale;
    const y = (clientY - rect.top) * scale;
    // Not a number either, while the canvas has no size
    if (!(y >= 0 && y <= DEPTH)) {
      last = null;
      return;
    }
    const now = performance.now() / 1000;
    const from = last;
    last = { x, y, time: now };
    // After a pause it may come from anywhere, like from outside the window
    if (!from || now - from.time > 0.2) return;

    pressedAt = now;
    stirred ??= { water: createRipples(WIDTH, DEPTH), from: now, steps: 0 };
    const moved = Math.hypot(x - from.x, y - from.y);
    const count = Math.max(1, Math.min(8, Math.ceil(moved / 20)));
    // Like a hand that dabbles, so that one small wave follows another. Never
    // twice the same, as an even stroke would look drawn.
    const dabble = Math.cos((now - stirred.from) * 20);
    const strength = 0.2 * Math.min(1, moved / count / 14) * dabble;
    for (let i = 1; i <= count; i++) {
      pressWater(
        stirred.water,
        from.x + ((x - from.x) * i) / count + (Math.random() - 0.5) * 30,
        from.y + ((y - from.y) * i) / count + (Math.random() - 0.5) * 9,
        strength * (0.4 + Math.random() * 1.4),
      );
    }
  };

  const inView = new IntersectionObserver((news) => {
    isInView = news[news.length - 1].isIntersecting;
    run();
  });
  inView.observe(canvas);
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  // Again for each larger version that the browser picks later
  picture.addEventListener('load', load);
  canvas.addEventListener('webglcontextlost', giveUp);
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  if (picture.complete) load();

  return () => {
    isStopped = true;
    cancelAnimationFrame(frame);
    inView.disconnect();
    size.disconnect();
    picture.removeEventListener('load', load);
    canvas.removeEventListener('webglcontextlost', giveUp);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
  };
}

/**
 * The sea of the hero's picture in slow motion. Its waves catch the light of the
 * sky, and the pointer stirs them. It lies exactly over the still one, which
 * stays in sight without a graphics card and for visitors who ask for less
 * motion. The parent has to have the place and the size of the whole picture.
 */
export function Sea({
  picture,
}: {
  picture: RefObject<HTMLImageElement | null>;
}) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const isStill = useReducedMotion();
  // Who opens the page further down needs no sea in the graphics card yet
  const { ref: seenRef, inView: isSeen } = useInView({ triggerOnce: true });
  const ref = useCallback(
    (node: HTMLCanvasElement | null) => {
      canvas.current = node;
      seenRef(node);
    },
    [seenRef],
  );

  useEffect(() => {
    if (isStill || !isSeen || !canvas.current || !picture.current) return;
    return letItFlow(canvas.current, picture.current);
  }, [isStill, isSeen, picture]);

  if (isStill) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden='true'
      className='pointer-events-none absolute bottom-0 left-0 w-full'
      style={{
        aspectRatio: `${WIDTH} / ${DEPTH}`,
      }}
    />
  );
}
