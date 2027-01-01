import { nextFullMoon } from './fullMoon';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** A few of the latest Tides, since the next one may already be scheduled. */
export const TIDES_QUERY = `query Tides {
  LeaderboardEpoch(order_by: { epochNumber: desc }, limit: 3) {
    endTime
    scheduledEndTime
  }
}`;

interface TidesResponse {
  /** `endTime` is null until a Tide has ended. */
  LeaderboardEpoch?: { endTime?: unknown; scheduledEndTime?: unknown }[];
}

/**
 * When the latest Tides end or ended, in milliseconds. Throws without a list of
 * them, so that an incomplete answer never replaces the Tides already known.
 */
export function parseTideEnds(data: unknown): number[] {
  const tides = (data as TidesResponse | null)?.LeaderboardEpoch;
  if (!Array.isArray(tides)) throw new Error('The answer has no Tides');
  return tides
    .map(
      ({ endTime, scheduledEndTime }) =>
        Number(endTime) || Number(scheduledEndTime),
    )
    .filter((seconds) => Number.isFinite(seconds) && seconds > 0)
    .map((seconds) => seconds * 1000);
}

/**
 * When the current Tide ends. Without a schedule, for example between two
 * Tides, that is the next full moon.
 */
export function nextTideEnd(tideEnds: number[], now: number) {
  const scheduled = tideEnds.filter((end) => end > now);
  if (scheduled.length > 0) return Math.min(...scheduled);
  // A Tide can end hours before its full moon, which is then not the next one
  return nextFullMoon(Math.max(now, ...tideEnds.map((end) => end + 7 * DAY)));
}

/** Whole days left, or hours on the last day. */
export function tideCountdown(tideEnds: number[], now: number) {
  const left = nextTideEnd(tideEnds, now) - now;
  const isLastDay = left < DAY;
  const value = isLastDay ? Math.ceil(left / HOUR) : Math.floor(left / DAY);
  const unit = isLastDay ? 'hour' : 'day';
  return { value, unit: value === 1 ? unit : `${unit}s` };
}
