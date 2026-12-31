import { fetchJson } from '@/utils/fetchJson';
import { queryIndexer } from '@/utils/queryIndexer';

const REVENUE_ENDPOINT =
  process.env.NEXT_PUBLIC_REVENUE_ENDPOINT ||
  'https://api.neverland.money/api/protocol/snapshot';

const REVENUE_QUERY = `query LiveRevenue {
  ProtocolStats_by_pk(id: "1") {
    protocolRevenueUsd
    supplyRevenueUsd
    updatedAt
  }
  Reserve {
    decimals
    lastUpdateTimestamp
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

const RAY = 1e27; // The unit of the pool's rates and indexes
const FULL_FACTOR = 10_000; // A reserve factor of 100%

export interface LiveRevenue {
  /** US dollars at `updatedAt`. */
  total: number;
  /** US dollars that borrowers pay in interest per second. */
  perSecond: number;
  /** Unix time in seconds. */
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
function readFigures<Key extends string>(row: unknown, ...keys: Key[]) {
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
  ProtocolStats_by_pk?: unknown;
  Reserve?: unknown[];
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
 * it is claimed, about once a week. Until then, the API reads it on-chain.
 *
 * Null when any part is missing or malformed, so no made-up total is shown.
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
  const now = nowMs / 1000;

  if (
    !earlier ||
    !latest ||
    !unclaimed ||
    latest.supplyRevenueUsd === 0 ||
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
  for (const row of indexer?.Reserve ?? []) {
    const reserve = readFigures(
      row,
      'decimals',
      'lastUpdateTimestamp',
      'priceInUsd',
      'reserveFactor',
      'totalScaledDebt',
      'variableBorrowIndex',
      'variableBorrowRate',
    );
    if (!reserve) return null;

    const debt =
      (reserve.totalScaledDebt / 10 ** reserve.decimals) *
      (reserve.variableBorrowIndex / RAY) *
      reserve.priceInUsd;
    const interest = (debt * (reserve.variableBorrowRate / RAY)) / YEAR;
    perSecond += interest;
    sinceLastEvents +=
      interest * Math.max(0, now - reserve.lastUpdateTimestamp);
    if (reserve.lastUpdateTimestamp > earlier.updatedAt) {
      const toTreasury = interest * (reserve.reserveFactor / FULL_FACTOR);
      newToTreasury += toTreasury;
      newToSuppliers += interest - toTreasury;
    }
  }
  // Somebody always pays interest, so a pace of zero is a missing figure too
  if (perSecond === 0) return null;

  const newlyBooked = latest.supplyRevenueUsd - earlier.supplyRevenueUsd;
  const newlyAccrued =
    newToSuppliers > 0 ? newlyBooked * (newToTreasury / newToSuppliers) : 0;
  const treasury = Math.max(
    earlier.protocolRevenueUsd + unclaimed.unclaimedUsd + newlyAccrued,
    // The API can read on-chain just after a claim that the indexer had not
    // booked yet, and then misses that amount on both sides
    latest.protocolRevenueUsd,
  );
  return {
    total: latest.supplyRevenueUsd + treasury + sinceLastEvents,
    perSecond,
    updatedAt: now,
  };
}

/** The total at a moment, as long as no new transaction changes the pace. */
export function revenueAt(revenue: LiveRevenue, nowMs: number) {
  const elapsed = Math.max(0, nowMs / 1000 - revenue.updatedAt);
  return revenue.total + revenue.perSecond * elapsed;
}

/** An amount on the page, and when it was there in milliseconds. */
export interface ShownRevenue {
  amount: number;
  at: number;
}

/**
 * The amount to show after the last one. Unclaimed revenue is worth less when
 * prices fall, but the number on the page never drops: it goes on at half the
 * pace until the total has caught up. An amount over a day ahead was wrong, so
 * it does not stay.
 */
export function nextShown(
  last: ShownRevenue,
  revenue: LiveRevenue,
  nowMs: number,
): ShownRevenue {
  const total = revenueAt(revenue, nowMs);
  const elapsed = Math.max(0, nowMs - last.at) / 1000;
  const slowed = last.amount + (revenue.perSecond * elapsed) / 2;
  const isAhead = slowed > total && slowed - total < revenue.perSecond * DAY;
  return { amount: isAhead ? slowed : total, at: nowMs };
}

export async function fetchRevenue(): Promise<LiveRevenue> {
  const url = new URL(REVENUE_ENDPOINT);
  url.searchParams.set('epochTimestamp', String(epochStart(Date.now())));
  const [api, indexer] = await Promise.all([
    fetchJson(url.href),
    queryIndexer(REVENUE_QUERY),
  ]);
  const revenue = parseRevenue(api, indexer, Date.now());
  if (!revenue) throw new Error('The revenue answers are incomplete');
  return revenue;
}
