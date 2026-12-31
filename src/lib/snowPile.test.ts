import { expect, it } from 'vitest';

import {
  addHeap,
  addSnow,
  brushSnow,
  createSnowPile,
  fillSnow,
  type SnowPile,
  settleSnow,
  surfaceAt,
  toPile,
} from './snowPile';

const total = (pile: SnowPile) =>
  pile.depth.reduce((sum, depth) => sum + depth, 0);

it('piles up where the snow lands, up to a limit', () => {
  const pile = createSnowPile(240, 28);
  addSnow(pile, 120, 30);
  expect(surfaceAt(pile, 120)).toBeLessThan(0);
  expect(surfaceAt(pile, 60)).toBe(0);

  for (let i = 0; i < 200; i++) addSnow(pile, 120, 30);
  expect(surfaceAt(pile, 120)).toBeGreaterThan(-11);
});

it('follows a rounded corner and leaves its steep end bare', () => {
  const pile = createSnowPile(240, 28);
  fillSnow(pile, 1);
  expect(surfaceAt(pile, 0)).toBe(28);
  expect(surfaceAt(pile, 240)).toBe(28);
  expect(surfaceAt(pile, 120)).toBeLessThan(-6);
});

it('hands over the snow it brushes off, and only within reach', () => {
  const pile = createSnowPile(240, 28);
  fillSnow(pile, 1);
  const before = total(pile);
  const far = surfaceAt(pile, 60);
  const area = brushSnow(pile, 120, 15);

  expect(area).toBeGreaterThan(0);
  expect(area / 3).toBeCloseTo(before - total(pile), 2);
  expect(surfaceAt(pile, 120)).toBeCloseTo(0);
  expect(surfaceAt(pile, 60)).toBe(far);
  for (let x = 0; x <= 240; x += 5) brushSnow(pile, x, 15);
  expect(total(pile)).toBeLessThan(before * 0.02);
});

it('softens the steep sides of a gap without losing snow', () => {
  const steepest = ({ depth }: SnowPile) =>
    Math.max(...depth.slice(1).map((d, i) => Math.abs(d - depth[i])));
  const pile = createSnowPile(240, 0);
  // Leave out the ends, where the snow thins out by itself
  for (let x = 60; x <= 180; x += 3) addSnow(pile, x, 18);
  brushSnow(pile, 120, 5);
  const before = { total: total(pile), steepest: steepest(pile) };
  expect(before.steepest).toBeGreaterThan(3);
  for (let i = 0; i < 200; i++) settleSnow(pile);

  expect(total(pile)).toBeCloseTo(before.total, 2);
  expect(steepest(pile)).toBeLessThan(1.8);
});

it('heaps up a snowball higher than flakes ever do, without losing snow', () => {
  const pile = createSnowPile(400, 28);
  fillSnow(pile, 1);
  const before = total(pile);
  const flat = surfaceAt(pile, 200);
  addHeap(pile, 200, 900);
  expect(total(pile) - before).toBeCloseTo(300, 0); // Columns are 3 wide
  for (let i = 0; i < 200; i++) settleSnow(pile);
  expect(total(pile) - before).toBeCloseTo(300, 0);
  expect(flat - surfaceAt(pile, 200)).toBeGreaterThan(12);
  expect(surfaceAt(pile, 40)).toBeGreaterThan(-11);
});

it('keeps a heap when more flakes land on it', () => {
  const pile = createSnowPile(400, 28);
  fillSnow(pile, 1);
  addHeap(pile, 200, 900);
  const top = surfaceAt(pile, 200);
  addSnow(pile, 200, 7);
  expect(surfaceAt(pile, 200)).toBe(top);
});

it('limits a heap, and leaves steep corners bare', () => {
  const pile = createSnowPile(120, 28);
  for (let i = 0; i < 20; i++) {
    addHeap(pile, 10, 5000);
    settleSnow(pile);
  }
  expect(Math.max(...pile.depth)).toBeLessThan(55);
  expect(surfaceAt(pile, 0)).toBe(28);
});

it('finds the same snow when its element is shown narrower or wider', () => {
  const pile = createSnowPile(240, 28);
  expect(toPile(pile, 114, 228)).toBeCloseTo(120);
  expect(toPile(pile, 126, 252)).toBeCloseTo(120);
  expect(toPile(pile, 120, 240)).toBe(120);
  // A brush that reaches 15 pixels on screen reaches further into the pile
  expect(toPile(pile, 15, 228)).toBeCloseTo(15.789, 3);
  // Nothing to scale by while the element has no width
  expect(toPile(pile, 15, 0)).toBe(15);
});
