import { expect, it } from 'vitest';

import { FULL_MOONS } from './fullMoon';
import { nextTideEnd, parseTideEnds, tideCountdown } from './tides';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const [moon, nextMoon] = FULL_MOONS;
const end = moon + 43 * 60_000;

it('reads when Tides end, and when they really ended', () => {
  expect(
    parseTideEnds({
      LeaderboardEpoch: [
        { endTime: null, scheduledEndTime: 300 },
        { endTime: '190', scheduledEndTime: 200 },
        { endTime: '0', scheduledEndTime: 100 },
        { endTime: null, scheduledEndTime: null },
        { endTime: null, scheduledEndTime: 'soon' },
      ],
    }),
  ).toEqual([300_000, 190_000, 100_000]);
  expect(parseTideEnds({ LeaderboardEpoch: [] })).toEqual([]);
});

it.each([null, undefined, {}, { LeaderboardEpoch: null }])(
  'takes %o for a failed answer, not for one without Tides',
  (data) => {
    expect(() => parseTideEnds(data)).toThrow();
  },
);

it('counts to the end of the current Tide, not to the full moon', () => {
  expect(nextTideEnd([end, end - 30 * DAY], moon - DAY)).toBe(end);
  expect(nextTideEnd([end], moon + 1)).toBe(end);
  // The one after it is already scheduled
  expect(nextTideEnd([end + 29 * DAY, end], moon)).toBe(end);
});

it('counts to the full moon without a schedule', () => {
  expect(nextTideEnd([], moon - DAY)).toBe(moon);
});

it('skips the full moon of a Tide that ended before it', () => {
  const early = moon - 2 * HOUR;
  expect(nextTideEnd([early], early)).toBe(nextMoon);
});

it.each([
  [22 * DAY + HOUR, 22, 'days'],
  [2 * DAY, 2, 'days'],
  [2 * DAY - 1, 1, 'day'],
  [DAY, 1, 'day'],
  [DAY - 1, 24, 'hours'],
  [HOUR, 1, 'hour'],
  [1, 1, 'hour'],
])('with %d ms left shows %d %s', (left, value, unit) => {
  expect(tideCountdown([end], end - left)).toEqual({ value, unit });
});
