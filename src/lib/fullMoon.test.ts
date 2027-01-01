import { expect, it } from 'vitest';

import { FULL_MOONS, nextFullMoon } from './fullMoon';

const DAY = 86_400_000;
const [first, second] = FULL_MOONS;
const last = FULL_MOONS[FULL_MOONS.length - 1];

it('moves to the next full moon once one has passed', () => {
  expect(nextFullMoon(first - 1)).toBe(first);
  expect(nextFullMoon(first)).toBe(second);
});

it('keeps going after the last listed date', () => {
  for (const now of [last, last + 40 * DAY, last + 400 * DAY]) {
    const wait = nextFullMoon(now) - now;
    expect(wait).toBeGreaterThan(0);
    expect(wait).toBeLessThan(30 * DAY);
  }
});
