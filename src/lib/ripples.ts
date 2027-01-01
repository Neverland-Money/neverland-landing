/**
 * Water that someone stirs, seen from low above it. A grid of heights in which
 * each point follows its neighbors, as in a real wave, so that waves spread,
 * meet and pass through each other.
 */
export interface Ripples {
  columns: number;
  rows: number;
  heights: Float32Array;
  /** One step ago */
  before: Float32Array;
  slopes: Uint8ClampedArray<ArrayBuffer>;
  cellWidth: number;
  cellHeight: number;
}

/** How large things look at the horizon. One pixel closer adds one to that. */
export const HORIZON_SCALE = 30;
/** Steps per second */
export const STEPS = 60;
/** Seconds after which nothing is left to see of any wave */
export const CALM_AFTER = 8;

const COLUMNS = 384;
const ROWS = 96;
const SPEED = 0.8 / STEPS;
/** Circles on the water look flat from so low */
const FLATNESS = 0.3;
/** What is left of a movement after each step */
const LASTING = 0.98;
const SLOPE_GAIN = 380;

/** Calm water. The size is that of the picture it belongs to, in its pixels. */
export function createRipples(width: number, height: number): Ripples {
  return {
    columns: COLUMNS,
    rows: ROWS,
    heights: new Float32Array(COLUMNS * ROWS),
    before: new Float32Array(COLUMNS * ROWS),
    slopes: new Uint8ClampedArray(COLUMNS * ROWS * 2).fill(128),
    cellWidth: width / COLUMNS,
    cellHeight: height / ROWS,
  };
}

/** Pushes the water down at a place, and up around it. */
export function pressWater(
  { columns, rows, heights, cellWidth, cellHeight }: Ripples,
  x: number,
  y: number,
  strength: number,
) {
  const size = (Math.max(0, y) + HORIZON_SCALE) * 0.085;
  const radiusX = Math.max(1.3, size / cellWidth);
  const radiusY = Math.max(1.3, (size * FLATNESS) / cellHeight);
  const middleX = x / cellWidth;
  const middleY = y / cellHeight;
  // The outermost cells stay still, as the edge of the water
  const top = Math.max(1, Math.ceil(middleY - 3 * radiusY));
  const bottom = Math.min(rows - 2, middleY + 3 * radiusY);
  const left = Math.max(1, Math.ceil(middleX - 3 * radiusX));
  const right = Math.min(columns - 2, middleX + 3 * radiusX);
  for (let row = top; row <= bottom; row++) {
    for (let column = left; column <= right; column++) {
      const distance =
        ((column - middleX) / radiusX) ** 2 + ((row - middleY) / radiusY) ** 2;
      heights[row * columns + column] -=
        strength * (1 - distance) * Math.exp(-distance);
    }
  }
}

/** Lets one step of time pass. */
export function stepRipples(water: Ripples) {
  const { columns, rows, heights, before, cellWidth, cellHeight } = water;
  for (let row = 1; row < rows - 1; row++) {
    const speed = SPEED * (row * cellHeight + HORIZON_SCALE);
    const pullX = (speed / cellWidth) ** 2;
    const pullY = ((speed * FLATNESS) / cellHeight) ** 2;
    const start = row * columns;
    for (let i = start + 1; i < start + columns - 1; i++) {
      const height = heights[i];
      // Written over the oldest heights, which nothing needs after this
      before[i] =
        height * 0.999 +
        (height - before[i]) * LASTING +
        pullX * (heights[i - 1] + heights[i + 1] - 2 * height) +
        pullY * (heights[i - columns] + heights[i + columns] - 2 * height);
    }
  }
  water.heights = before;
  water.before = heights;
}

/** The slopes to the right and toward the viewer, as bytes around 128. The
 * array rounds and limits them by itself. */
export function slopesOf({ columns, rows, heights, slopes }: Ripples) {
  for (let row = 1; row < rows - 1; row++) {
    const start = row * columns;
    for (let i = start + 1; i < start + columns - 1; i++) {
      slopes[2 * i] = 128 + (heights[i + 1] - heights[i - 1]) * SLOPE_GAIN;
      slopes[2 * i + 1] =
        128 + (heights[i + columns] - heights[i - columns]) * SLOPE_GAIN;
    }
  }
  return slopes;
}
