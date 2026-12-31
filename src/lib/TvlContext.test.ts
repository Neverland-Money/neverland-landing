import { expect, it } from 'vitest';

import { formatTvl } from './TvlContext';

it.each([
  [999.99, '999.99'],
  [999.995, '1.00K'],
  ['425845.34', '425.85K'],
  [999_994, '999.99K'],
  [999_999, '1.00M'],
  [1_234_567.89, '1.23M'],
])('formats %s as %s', (value, expected) => {
  expect(formatTvl(value)).toBe(expected);
});
