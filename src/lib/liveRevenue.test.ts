import { expect, it, vi } from 'vitest';

import { epochStart, nextShown, parseRevenue, revenueAt } from './liveRevenue';

// Next.js inlines the endpoint overrides, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

const stats = (claimed: unknown, suppliers: unknown, updatedAt: unknown) => ({
  protocolRevenueUsd: claimed,
  supplyRevenueUsd: suppliers,
  updatedAt,
});

/** Its borrowers pay this many dollars per second, a quarter to the treasury. */
const reserve = (perSecond: number, lastUpdateTimestamp: number) => ({
  decimals: 6,
  lastUpdateTimestamp,
  priceInUsd: 2,
  reserveFactor: '2500',
  // At this price, index and rate, a token costs a dollar of interest per year
  totalScaledDebt: String(perSecond * 31_536_000 * 1e6),
  variableBorrowIndex: '1250000000000000000000000000',
  variableBorrowRate: '400000000000000000000000000',
});

const api = { ProtocolStats_by_pk: stats(100, 900, 1000), unclaimedUsd: 20 };
const indexer = {
  ProtocolStats_by_pk: stats(100, 900, 1000),
  Reserve: [reserve(4, 1000), reserve(1, 990)],
};
const indexerWith = (claimed: unknown, suppliers: unknown) => ({
  ...indexer,
  ProtocolStats_by_pk: stats(claimed, suppliers, 1000),
});

it.each([
  ['2026-12-31T00:09:59Z', '2026-12-24T00:00:00Z'],
  ['2026-12-31T00:10:00Z', '2026-12-31T00:00:00Z'],
  ['2027-01-07T00:09:59Z', '2026-12-31T00:00:00Z'],
])('at %s asks for the epoch from %s', (now, start) => {
  expect(epochStart(Date.parse(now)) * 1000).toBe(Date.parse(start));
});

it('adds what each reserve has earned since its last event', () => {
  const revenue = parseRevenue(api, indexer, 1_010_000);
  // Suppliers, claimed, unclaimed, then ten and twenty seconds of interest
  expect(revenue?.total).toBeCloseTo(900 + 100 + 20 + 4 * 10 + 1 * 20);
  expect(revenue?.perSecond).toBeCloseTo(5);
  expect(revenue?.updatedAt).toBe(1010);
});

it('shows the same total after a reload as on a page that stayed open', () => {
  const open = parseRevenue(api, indexer, 1_010_000);
  const reloaded = parseRevenue(api, indexer, 1_070_000);
  expect(open && revenueAt(open, 1_070_000)).toBeCloseTo(1380);
  expect(reloaded?.total).toBeCloseTo(1380);
});

// At second 1030 a transaction books the interest of the first reserve, 90 for
// suppliers and 30 for the treasury, and doubles its pace
const newApi = (claimed: number, unclaimedUsd: number) => ({
  ProtocolStats_by_pk: stats(claimed, 990, 1030),
  unclaimedUsd,
});
it.each([
  ['a transaction', api, 100],
  ['a transaction that the API knows about', newApi(100, 50), 100],
  ['a claim', api, 150],
  ['a claim that the API knows about', newApi(150, 0), 150],
  ['a claim that the API has only half seen', newApi(100, 0), 150],
])('goes on without a jump after %s', (_name, apiNow, claimed) => {
  const before = parseRevenue(api, indexer, 1_010_000);
  const after = parseRevenue(
    apiNow,
    {
      ProtocolStats_by_pk: stats(claimed, 990, 1030),
      Reserve: [reserve(8, 1030), reserve(1, 990)],
    },
    1_030_000,
  );
  expect(before && revenueAt(before, 1_030_000)).toBeCloseTo(1180);
  expect(after?.total).toBeCloseTo(1180);
  expect(after?.perSecond).toBeCloseTo(9);
});

it('accepts numbers sent as strings', () => {
  const revenue = parseRevenue(
    { ProtocolStats_by_pk: stats('100', '900', '1000'), unclaimedUsd: '20' },
    { ...indexer, ProtocolStats_by_pk: stats('100', '900', '1000') },
    1_010_000,
  );
  expect(revenue).toEqual(parseRevenue(api, indexer, 1_010_000));
});

it.each([
  ['no answer from the API', null, indexer],
  ['no answer from the indexer', api, null],
  ['no unclaimed revenue', { ...api, unclaimedUsd: null }, indexer],
  ['a null total', api, indexerWith(100, null)],
  ['a zero total', api, indexerWith(0, 0)],
  ['a negative total', api, indexerWith(100, -900)],
  ['a malformed total', api, indexerWith(100, '12invalid')],
  ['a blank total', api, indexerWith('', 900)],
  ['no reserves', api, { ...indexer, Reserve: [] }],
  ['no debt', api, { ...indexer, Reserve: [reserve(0, 1000)] }],
  [
    'a reserve without a price',
    api,
    { ...indexer, Reserve: [{ ...reserve(4, 1000), priceInUsd: null }] },
  ],
])('rejects %s', (_name, apiAnswer, indexerAnswer) => {
  expect(parseRevenue(apiAnswer, indexerAnswer, 1_010_000)).toBeNull();
});

it('rejects an indexer that is over a day behind', () => {
  const day = 86_400;
  expect(parseRevenue(api, indexer, (1000 + day) * 1000)).not.toBeNull();
  expect(parseRevenue(api, indexer, (1001 + day) * 1000)).toBeNull();
});

it('never counts back for a clock that runs behind', () => {
  expect(parseRevenue(api, indexer, 900_000)?.total).toBeCloseTo(1020);
  const revenue = { total: 305, perSecond: 0.2, updatedAt: 1100 };
  expect(revenueAt(revenue, 1_000_000)).toBe(305);
});

it('shows the total as long as it is not below the last number', () => {
  const revenue = { total: 1000, perSecond: 2, updatedAt: 100 };
  const last = { amount: 990, at: 100_000 };
  expect(nextShown(last, revenue, 110_000)).toEqual({
    amount: 1020,
    at: 110_000,
  });
});

it('goes on at half the pace until a lower total has caught up', () => {
  const revenue = { total: 1000, perSecond: 2, updatedAt: 100 };
  const last = { amount: 1010, at: 100_000 };
  expect(nextShown(last, revenue, 104_000).amount).toBe(1014);
  expect(nextShown(last, revenue, 110_000).amount).toBe(1020);
  expect(nextShown(last, revenue, 111_000).amount).toBe(1022);
});

it('drops a number that is over a day ahead', () => {
  const revenue = { total: 1000, perSecond: 2, updatedAt: 100 };
  const ahead = 2 * 86_400;
  const next = (amount: number) =>
    nextShown({ amount, at: 100_000 }, revenue, 100_000).amount;
  expect(next(999 + ahead)).toBe(999 + ahead);
  expect(next(1000 + ahead)).toBe(1000);
});
