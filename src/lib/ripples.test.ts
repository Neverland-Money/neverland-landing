import { expect, it } from 'vitest';

import {
  CALM_AFTER,
  createRipples,
  pressWater,
  type Ripples,
  slopesOf,
  stepRipples,
} from './ripples';

const WIDTH = 3072;
const DEPTH = 268;
const CALM = 128;

const run = (water: Ripples, seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) stepRipples(water);
};
/** How far to the right of the middle the water moves, at a depth */
const reach = (water: Ripples, y: number) => {
  const row = Math.round((y / DEPTH) * water.rows) * water.columns;
  let last = 0;
  for (let column = water.columns / 2; column < water.columns; column++) {
    if (Math.abs(water.heights[row + column]) > 0.001) last = column;
  }
  return ((last - water.columns / 2) / water.columns) * WIDTH;
};

it('sends waves outward, faster and farther close to the viewer', () => {
  const [far, close] = [60, 200].map((y) => {
    const water = createRipples(WIDTH, DEPTH);
    pressWater(water, WIDTH / 2, y, 0.3);
    const pressed = reach(water, y);
    run(water, 0.7);
    expect(reach(water, y)).toBeGreaterThan(pressed + 20);
    return reach(water, y);
  });
  expect(close).toBeGreaterThan(far * 1.4);
});

it('stays within bounds however long someone stirs it', () => {
  const water = createRipples(WIDTH, DEPTH);
  for (let i = 0; i < 1200; i++) {
    const strength = i % 2 ? 0.3 : -0.3;
    pressWater(water, 1500 + (i % 30) * 10, 20 + (i % 240), strength);
    stepRipples(water);
  }
  const highest = water.heights.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
  expect(highest).toBeLessThan(5);
});

it('is calm at first, and again after a while', () => {
  const water = createRipples(WIDTH, DEPTH);
  const isCalm = () => slopesOf(water).every((x) => Math.abs(x - CALM) <= 1);
  expect(isCalm()).toBe(true);
  for (let x = 1000; x < 2000; x += 20) pressWater(water, x, 150, 0.2);
  expect(isCalm()).toBe(false);
  run(water, CALM_AFTER);
  expect(isCalm()).toBe(true);
});

it('ignores what happens beside the water', () => {
  const water = createRipples(WIDTH, DEPTH);
  pressWater(water, -500, 100, 1);
  pressWater(water, 1500, 900, 1);
  expect(water.heights.every((height) => height === 0)).toBe(true);
});
