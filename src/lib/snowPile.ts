/** Snow lying on top of one element, kept as a row of columns. All in pixels. */
export type SnowPile = {
  width: number;
  /** Depth of the snow in each column */
  depth: Float32Array;
  /** How high flakes pile up in each column, less toward rounded corners */
  limit: Float32Array;
  /** How far the element's own edge drops below its top in each column */
  edge: Float32Array;
};

const COLUMN = 3;
const MAX_DEPTH = 10;
/** How much higher than flakes a heap can get */
const HEAP = 5;
/** Neighboring columns slide once one stands this much above the other */
const STEEPEST = 1.6;

export function createSnowPile(width: number, radius: number): SnowPile {
  const count = Math.max(4, Math.round(width / COLUMN) + 1);
  const pile = {
    width,
    depth: new Float32Array(count),
    limit: new Float32Array(count),
    edge: new Float32Array(count),
  };
  // Snow slides off where a corner gets steep
  const start = radius * 0.15;
  const ramp = Math.max(radius * 0.75, 10);
  // Two slow waves keep a full pile from looking ruled
  const phase = Math.random() * 6;

  for (let i = 0; i < count; i++) {
    const x = (i / (count - 1)) * width;
    const inset = Math.min(x, width - x);
    const cut = Math.max(0, radius - inset);
    pile.edge[i] = radius - Math.sqrt(radius * radius - cut * cut);
    const t = Math.min(1, Math.max(0, (inset - start) / ramp));
    const wave =
      0.84 + 0.1 * Math.sin(x / 23 + phase) + 0.06 * Math.sin(x / 9 + phase);
    pile.limit[i] = MAX_DEPTH * t * (2 - t) * wave;
  }
  return pile;
}

/**
 * Turns pixels on screen into the pile's own, which keep its element's plain
 * width while the element is shown narrower or wider, as when it tilts.
 */
export const toPile = (pile: SnowPile, pixels: number, shownWidth: number) =>
  pixels * (pile.width / (shownWidth || pile.width));

const columnAt = (pile: SnowPile, x: number) =>
  Math.min(
    pile.depth.length - 1,
    Math.max(0, Math.round((x / pile.width) * (pile.depth.length - 1))),
  );

/** How far the snow's surface is below the element's top, negative above it. */
export function surfaceAt(pile: SnowPile, x: number) {
  const i = columnAt(pile, x);
  return pile.edge[i] - pile.depth[i];
}

export const depthAt = (pile: SnowPile, x: number) =>
  pile.depth[columnAt(pile, x)];

/** Fills every column to a share of what it can hold. */
export function fillSnow(pile: SnowPile, share: number) {
  for (let i = 0; i < pile.depth.length; i++) {
    pile.depth[i] = pile.limit[i] * share;
  }
}

/** Lands an area of snow around x. What the pile cannot hold is lost. */
export function addSnow(pile: SnowPile, x: number, area: number) {
  const center = columnAt(pile, x);
  const shares = [0.1, 0.24, 0.32, 0.24, 0.1];
  shares.forEach((share, offset) => {
    const i = center + offset - 2;
    if (i < 0 || i >= pile.depth.length) return;
    // A heap is higher than that already, and stays as it is
    const top = Math.max(pile.limit[i], pile.depth[i]);
    pile.depth[i] = Math.min(top, pile.depth[i] + (area * share) / COLUMN);
  });
}

/** Lands a round heap of snow on x, just flat enough not to slide. */
export function addHeap(pile: SnowPile, x: number, area: number) {
  const { depth, limit } = pile;
  const reach = Math.sqrt(area) * 1.72;
  const center = columnAt(pile, x);
  const columns = Math.ceil(reach / COLUMN);
  for (let offset = 1 - columns; offset < columns; offset++) {
    const i = center + offset;
    if (i < 0 || i >= depth.length) continue;
    // Bell-shaped, so its columns add up to the area
    const share = (1 + Math.cos((offset / columns) * Math.PI)) / (2 * columns);
    const top = Math.max(limit[i] * HEAP, depth[i]);
    depth[i] = Math.min(top, depth[i] + (area * share) / COLUMN);
  }
}

/** Lets steep spots slide, so a brushed gap gets soft sides. */
export function settleSnow({ depth, limit }: SnowPile) {
  for (let i = 1; i < depth.length; i++) {
    const step = depth[i] - depth[i - 1];
    const excess = Math.abs(step) - STEEPEST;
    if (excess <= 0) continue;
    const [from, to] = step > 0 ? [i, i - 1] : [i - 1, i];
    const room = Math.max(0, limit[to] * HEAP - depth[to]);
    const moved = Math.min(excess / 4, room);
    depth[from] -= moved;
    depth[to] += moved;
  }
}

/** Takes the snow within reach of x and returns its area. */
export function brushSnow(pile: SnowPile, x: number, reach: number) {
  const { depth, width } = pile;
  let area = 0;
  for (let i = 0; i < depth.length; i++) {
    const away = Math.abs((i / (depth.length - 1)) * width - x) / reach;
    if (away >= 1) continue;
    const taken = depth[i] * (1 - away * away);
    depth[i] -= taken;
    area += taken * COLUMN;
  }
  return area;
}
