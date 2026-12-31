import { fetchJson } from '@/utils/fetchJson';
import { queryIndexer } from '@/utils/queryIndexer';

const REVENUE_ENDPOINT =
  process.env.NEXT_PUBLIC_REVENUE_ENDPOINT ||
  'https://api.neverland.money/api/protocol/snapshot';

const REVENUE_QUERY = `query LiveRevenue {
  MintedToTreasury(order_by: { timestamp: desc }, limit: 1) {
    timestamp
  }
  ProtocolStats_by_pk(id: "1") {
    protocolRevenueUsd
    supplyRevenueUsd
    updatedAt
  }
  Reserve {
    decimals
    lastUpdateTimestamp
    lifetimeSuppliersInterestEarned
    priceInUsd
    reserveFactor
    totalScaledDebt
    variableBorrowIndex
    variableBorrowRate
  }
}`;

// In seconds, with a year as long as the lending pool counts it
const DAY = 86_400;
const WEEK = 604_800;
const YEAR = 31_536_000;
/** The API keeps each of its two readings for up to six minutes. */
const SETTLING = 600;

const RAY = 1e27; // The unit of the pool's rates and indexes
const FULL_FACTOR = 10_000; // A reserve factor of 100%

export interface LiveRevenue {
  /** US dollars at `updatedAt`. */
  total: number;
  /** US dollars that borrowers pay in interest per second. */
  perSecond: number;
  /** Unix time in seconds, by the visitor's clock. */
  updatedAt: number;
}

/**
 * The start of the current epoch in Unix seconds, which the API asks for. Epochs
 * start on Thursdays at 00:00 UTC, as Unix time did. The switch comes ten
 * minutes late, because the API rejects an epoch that its clock has not reached.
 */
export function epochStart(nowMs: number) {
  return Math.floor((nowMs / 1000 - 600) / WEEK) * WEEK;
}

/**
 * Reads figures, which can arrive as strings. Null if any of them is missing,
 * malformed or negative.
 */
export function readFigures<Key extends string>(row: unknown, ...keys: Key[]) {
  const figures = {} as Record<Key, number>;
  for (const key of keys) {
    const value = (row as Record<string, unknown> | null | undefined)?.[key];
    const isText = typeof value === 'string' && value.trim() !== '';
    const figure = isText ? Number(value) : value;
    if (typeof figure !== 'number' || !Number.isFinite(figure) || figure < 0) {
      return null;
    }
    figures[key] = figure;
  }
  return figures;
}

interface ApiAnswer {
  /** The indexer's totals when the API last asked, some minutes ago. */
  ProtocolStats_by_pk?: unknown;
  unclaimedUsd?: unknown;
}

interface IndexerAnswer {
  /** The last claim of the treasury's revenue. */
  MintedToTreasury?: unknown;
  ProtocolStats_by_pk?: unknown;
  Reserve?: unknown;
}

/**
 * Revenue is the interest that borrowers pay. In the lending pool its pace only
 * changes when a transaction touches a reserve, so a reserve's debt and rate at
 * its last event tell what it has earned since. The next event books just that,
 * and the count goes on from there. So a reload shows the same total as a page
 * that stayed open.
 *
 * Most of the interest goes to suppliers, and the indexer books their part at
 * each event. The rest goes to the treasury, and the indexer only books it when
 * it is claimed, about once a week. Until then, the API reads it on-chain every
 * few minutes. What events have booked for the treasury since then is estimated
 * from what those reserves earn now. In a week of real events that was mostly
 * exact, and at worst 20 minutes of counting off, while waiting for the API
 * each time would hide the total for hours a day.
 *
 * When one of them has just lost its last loan, that tells nothing, and unless
 * they all pay the treasury the same share, only the API's next answer does.
 * Nor does the suppliers' part tell anything about a reserve that gives the
 * treasury all of its interest. And right after a claim, the API's claimed and
 * unclaimed revenue can be from different sides of it.
 *
 * Null when any part is missing, malformed or unclear like that, so no made-up
 * total is shown.
 */
export function parseRevenue(
  apiAnswer: unknown,
  indexerAnswer: unknown,
  nowMs: number,
): LiveRevenue | null {
  const api = apiAnswer as ApiAnswer | null;
  const indexer = indexerAnswer as IndexerAnswer | null;
  const stats = [
    'protocolRevenueUsd',
    'supplyRevenueUsd',
    'updatedAt',
  ] as const;
  const earlier = readFigures(api?.ProtocolStats_by_pk, ...stats);
  const latest = readFigures(indexer?.ProtocolStats_by_pk, ...stats);
  const unclaimed = readFigures(api, 'unclaimedUsd');
  const claims = indexer?.MintedToTreasury;
  const claim = Array.isArray(claims) && readFigures(claims[0], 'timestamp');
  const reserves = indexer?.Reserve;
  const now = nowMs / 1000;

  if (
    !earlier ||
    !latest ||
    !unclaimed ||
    !claim ||
    claim.timestamp > earlier.updatedAt - SETTLING ||
    !Array.isArray(reserves) ||
    latest.supplyRevenueUsd === 0 ||
    // Else the interest since its older events would partly count twice
    latest.updatedAt < earlier.updatedAt ||
    // It only ever grows, so one of the two answers is wrong
    latest.supplyRevenueUsd < earlier.supplyRevenueUsd ||
    // Only a claim changes it, and there was none since the API's reading
    latest.protocolRevenueUsd !== earlier.protocolRevenueUsd ||
    // An indexer that starts over needs a while to catch up
    now - latest.updatedAt > DAY
  ) {
    return null;
  }

  let perSecond = 0;
  let sinceLastEvents = 0;
  // Of the reserves with an event that the API does not know about yet
  let newToTreasury = 0;
  let newToSuppliers = 0;
  const newFactors = new Set<number>();
  let isRepaid = false;
  for (const row of reserves) {
    const reserve = readFigures(
      row,
      'decimals',
      'lastUpdateTimestamp',
      'lifetimeSuppliersInterestEarned',
      'priceInUsd',
      'reserveFactor',
      'totalScaledDebt',
      'variableBorrowIndex',
      'variableBorrowRate',
    );
    if (!reserve) return null;
    // Only a reserve that nobody borrows from can do without any of these
    const { priceInUsd, lastUpdateTimestamp, variableBorrowIndex } = reserve;
    const isComplete = priceInUsd && lastUpdateTimestamp && variableBorrowIndex;
    if (reserve.totalScaledDebt > 0 && !isComplete) return null;
    if (reserve.reserveFactor > FULL_FACTOR) return null;

    const debt =
      (reserve.totalScaledDebt / 10 ** reserve.decimals) *
      (reserve.variableBorrowIndex / RAY) *
      reserve.priceInUsd;
    const interest = (debt * (reserve.variableBorrowRate / RAY)) / YEAR;
    perSecond += interest;
    sinceLastEvents +=
      interest * Math.max(0, now - reserve.lastUpdateTimestamp);
    if (reserve.lastUpdateTimestamp <= earlier.updatedAt) continue;

    // What it has booked shows nowhere, not even whether it ever had a loan
    if (reserve.reserveFactor === FULL_FACTOR) return null;
    // Nobody had borrowed from it before its last event, so it booked nothing
    if (reserve.lifetimeSuppliersInterestEarned === 0) continue;

    newFactors.add(reserve.reserveFactor);
    isRepaid ||= interest === 0;
    // Without loans any weight will do, as it counts only if all of these
    // reserves pay the treasury the same share
    const weight = interest || Number.EPSILON;
    const toTreasury = weight * (reserve.reserveFactor / FULL_FACTOR);
    newToTreasury += toTreasury;
    newToSuppliers += weight - toTreasury;
  }
  if (isRepaid && newFactors.size > 1) return null;

  const newlyBooked = latest.supplyRevenueUsd - earlier.supplyRevenueUsd;
  const newlyAccrued =
    newToSuppliers > 0 ? newlyBooked * (newToTreasury / newToSuppliers) : 0;
  const treasury =
    earlier.protocolRevenueUsd + unclaimed.unclaimedUsd + newlyAccrued;
  const total = latest.supplyRevenueUsd + treasury + sinceLastEvents;
  // Somebody always pays interest, so a pace of zero is a missing figure too
  if (perSecond === 0 || !Number.isFinite(total + perSecond)) return null;
  // A clock that runs behind misses some of the latest interest here, but the
  // count still goes on at once. Waiting for the clock would look broken.
  return { total, perSecond, updatedAt: now };
}

/** The total at a moment, as long as no new transaction changes the pace. */
export function revenueAt(revenue: LiveRevenue, nowMs: number) {
  const elapsed = Math.max(0, nowMs / 1000 - revenue.updatedAt);
  return revenue.total + revenue.perSecond * elapsed;
}

/**
 * Whether the count may go on from this answer while no new one arrives. After
 * a day, the pace may have changed too much, as with an indexer that is behind.
 */
export function isRecent(
  { updatedAt }: Pick<LiveRevenue, 'updatedAt'>,
  nowMs: number,
) {
  return nowMs / 1000 - updatedAt <= DAY;
}

/** An amount on the page, and when it was there in milliseconds. */
export interface ShownRevenue {
  amount: number;
  at: number;
}

/**
 * The amount to show after the last one. Unclaimed revenue is worth less when
 * prices fall, but the number on the page never drops: it goes on at half the
 * pace until the total has caught up. Unclaimed revenue is far less than 1% of
 * the total, so an amount further ahead than that was wrong and does not stay.
 */
export function nextShown(
  last: ShownRevenue,
  revenue: LiveRevenue,
  nowMs: number,
): ShownRevenue {
  const total = revenueAt(revenue, nowMs);
  const limit = total * 1.01;
  if (last.amount > limit) return { amount: total, at: nowMs };

  // The pace may be new, and says nothing about the time before its answer
  const start = Math.max(last.at / 1000, revenue.updatedAt);
  const elapsed = Math.max(0, nowMs / 1000 - start);
  // Not past the limit after a long pause, or it would drop the next time
  const slowed = Math.min(
    last.amount + (revenue.perSecond * elapsed) / 2,
    limit,
  );
  return { amount: Math.max(total, slowed), at: nowMs };
}

export async function fetchRevenue(): Promise<LiveRevenue> {
  const url = new URL(REVENUE_ENDPOINT, document.baseURI);
  url.searchParams.set('epochTimestamp', String(epochStart(Date.now())));
  const [api, indexer] = await Promise.all([
    fetchJson(url.href),
    queryIndexer(REVENUE_QUERY),
  ]);
  const revenue = parseRevenue(api, indexer, Date.now());
  if (!revenue) throw new Error('The revenue answers are incomplete');
  return revenue;
}
