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
  lifetimeSuppliersInterestEarned: '1000000',
  priceInUsd: 2,
  reserveFactor: '2500',
  // At this price, index and rate, a token costs a dollar of interest per year
  totalScaledDebt: String(perSecond * 31_536_000 * 1e6),
  variableBorrowIndex: '1250000000000000000000000000',
  variableBorrowRate: '400000000000000000000000000',
});

const api = { ProtocolStats_by_pk: stats(100, 900, 1000), unclaimedUsd: 20 };
const indexer = {
  MintedToTreasury: [{ timestamp: 300 }],
  ProtocolStats_by_pk: stats(100, 900, 1000),
  Reserve: [reserve(4, 1000), reserve(1, 990)],
};
const apiWith = (claimed: unknown) => ({
  ProtocolStats_by_pk: stats(claimed, 900, 1000),
});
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
  ['a transaction', api],
  ['a transaction that the API knows about', newApi(100, 50)],
])('goes on without a jump after %s', (_name, apiNow) => {
  const before = parseRevenue(api, indexer, 1_010_000);
  const after = parseRevenue(
    apiNow,
    {
      ...indexer,
      ProtocolStats_by_pk: stats(100, 990, 1030),
      Reserve: [reserve(8, 1030), reserve(1, 990)],
    },
    1_030_000,
  );
  expect(before && revenueAt(before, 1_030_000)).toBeCloseTo(1180);
  expect(after?.total).toBeCloseTo(1180);
  expect(after?.perSecond).toBeCloseTo(9);
});

it('waits after a claim until the API has read both of its figures anew', () => {
  const after = (timestamp: unknown) => {
    const MintedToTreasury = [{ timestamp }];
    return parseRevenue(api, { ...indexer, MintedToTreasury }, 1_010_000);
  };
  expect(after(400)?.total).toBeCloseTo(1080);
  // What it calls unclaimed can be from before the claim, and count twice
  expect(after(401)).toBeNull();
  // Or it is from after a claim that its total does not include yet
  expect(after(1005)).toBeNull();
  expect(after(null)).toBeNull();
});

it('keeps the treasury part of a loan that was just repaid in full', () => {
  // Like above, but the first reserve has no debt left to pay interest on
  const revenue = parseRevenue(
    api,
    {
      ...indexer,
      ProtocolStats_by_pk: stats(100, 990, 1030),
      Reserve: [reserve(0, 1030), reserve(1, 990)],
    },
    1_030_000,
  );
  expect(revenue?.total).toBeCloseTo(1180);
  expect(revenue?.perSecond).toBeCloseTo(1);
});

// The second reserve pays nothing to the treasury, and has an event as well. Its
// 40 dollars and the 90 of the first one arrive as a single amount
const mixedNews = {
  ...indexer,
  ProtocolStats_by_pk: stats(100, 1030, 1030),
  Reserve: [reserve(0, 1030), { ...reserve(1, 1030), reserveFactor: '0' }],
};

it('waits for the API when it is unclear how much a repaid loan has paid', () => {
  expect(parseRevenue(api, mixedNews, 1_030_000)).toBeNull();

  const newerApi = {
    ProtocolStats_by_pk: stats(100, 1030, 1030),
    unclaimedUsd: 50,
  };
  const revenue = parseRevenue(newerApi, mixedNews, 1_030_000);
  expect(revenue?.total).toBeCloseTo(1180);
});

const allToTreasury = {
  lifetimeSuppliersInterestEarned: '0',
  reserveFactor: '10000',
};
it.each([
  ['alone', 4, reserve(1, 990), 900, 140],
  ['after its last loan', 0, reserve(1, 990), 900, 140],
  ['along with one that shares it', 4, reserve(1, 1030), 930, 150],
])(
  'waits for it when a reserve gives all interest to the treasury, %s',
  (_name, perSecond, other, suppliers, unclaimedUsd) => {
    const ProtocolStats_by_pk = stats(100, suppliers, 1030);
    const news = {
      ...indexer,
      ProtocolStats_by_pk,
      Reserve: [{ ...reserve(perSecond, 1030), ...allToTreasury }, other],
    };
    // Suppliers got nothing of it, which hides the 120 dollars of the treasury
    expect(parseRevenue(api, news, 1_030_000)).toBeNull();

    const newerApi = { ProtocolStats_by_pk, unclaimedUsd };
    expect(parseRevenue(newerApi, news, 1_030_000)?.total).toBeCloseTo(1180);
  },
);

it('needs no such wait when the reserves pay the treasury the same share', () => {
  const Reserve = [reserve(0, 1030), reserve(1, 1030)];
  const revenue = parseRevenue(api, { ...mixedNews, Reserve }, 1_030_000);
  // A third of the 130 dollars for suppliers goes to the treasury on top
  expect(revenue?.total).toBeCloseTo(1030 + 120 + 130 / 3);
});

it.each([
  ['a deposit where nobody has ever borrowed', 0],
  ['a first loan, which has booked nothing yet', 100],
])('needs no such wait for %s', (_name, pace) => {
  const news = {
    ...reserve(pace, 1030),
    lifetimeSuppliersInterestEarned: '0',
    reserveFactor: '5000',
  };
  // Whether the reserve that has booked the interest still has loans or not
  for (const perSecond of [8, 0]) {
    const answer = {
      ...indexer,
      ProtocolStats_by_pk: stats(100, 990, 1030),
      Reserve: [reserve(perSecond, 1030), reserve(1, 990), news],
    };
    expect(parseRevenue(api, answer, 1_030_000)?.total).toBeCloseTo(1180);
  }
});

it('accepts a new reserve, which has no price before its first event', () => {
  const Reserve = [...indexer.Reserve, { ...reserve(0, 0), priceInUsd: 0 }];
  expect(parseRevenue(api, { ...indexer, Reserve }, 1_010_000)).toEqual(
    parseRevenue(api, indexer, 1_010_000),
  );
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
  ['an indexer that knows less than the API', newApi(100, 50), indexer],
  ['an API that misses a claim', { ...api, ...apiWith(0) }, indexer],
  ['an API with another claim', { ...api, ...apiWith(99) }, indexer],
  ['an indexer that misses a claim', api, indexerWith(0, 900)],
  ['a malformed total', api, indexerWith(100, '12invalid')],
  ['a blank total', api, indexerWith('', 900)],
  ['no reserves', api, { ...indexer, Reserve: [] }],
  ['no claims', api, { ...indexer, MintedToTreasury: undefined }],
  ['reserves that are no list', api, { ...indexer, Reserve: {} }],
  ['no debt', api, { ...indexer, Reserve: [reserve(0, 1000)] }],
  [
    'a reserve without a price',
    api,
    { ...indexer, Reserve: [{ ...reserve(4, 1000), priceInUsd: null }] },
  ],
  [
    'debt without a price',
    api,
    {
      ...indexer,
      Reserve: [{ ...reserve(4, 1000), priceInUsd: 0 }, reserve(1, 990)],
    },
  ],
  [
    'debt without the time of its last event',
    api,
    {
      ...indexer,
      Reserve: [reserve(4, 0), reserve(1, 990)],
    },
  ],
  [
    'debt without an index',
    api,
    {
      ...indexer,
      Reserve: [
        { ...reserve(4, 1000), variableBorrowIndex: '0' },
        reserve(1, 990),
      ],
    },
  ],
  [
    'a reserve factor above 100%',
    api,
    { ...indexer, Reserve: [{ ...reserve(4, 1000), reserveFactor: '10001' }] },
  ],
  [
    'a debt that is too large to calculate with',
    api,
    {
      ...indexer,
      Reserve: [{ ...reserve(4, 1000), decimals: 0, totalScaledDebt: '1e308' }],
    },
  ],
])('rejects %s', (_name, apiAnswer, indexerAnswer) => {
  expect(parseRevenue(apiAnswer, indexerAnswer, 1_010_000)).toBeNull();
});

// Else the total would be below zero, zero, and slightly too low
it.each([100, 135, 899])(
  'rejects suppliers with %d dollars who had 900 before',
  (suppliers) => {
    const news = {
      ...indexer,
      ProtocolStats_by_pk: stats(100, suppliers, 1030),
      Reserve: [reserve(4, 1030)],
    };
    expect(parseRevenue(api, news, 1_030_000)).toBeNull();
  },
);

it('rejects an indexer that is over a day behind', () => {
  const day = 86_400;
  expect(parseRevenue(api, indexer, (1000 + day) * 1000)).not.toBeNull();
  expect(parseRevenue(api, indexer, (1001 + day) * 1000)).toBeNull();
});

it('never counts back or waits for a clock that runs behind', () => {
  const behind = parseRevenue(api, indexer, 900_000);
  expect(behind?.total).toBeCloseTo(1020);
  expect(behind && revenueAt(behind, 901_000)).toBeCloseTo(1025);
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
  const soon = nextShown(last, revenue, 104_000);
  expect(soon.amount).toBe(1014);
  expect(nextShown(soon, revenue, 106_000).amount).toBe(1016);
  // The same without a step in between, as after a pause in the background
  expect(nextShown(last, revenue, 106_000).amount).toBe(1016);
  expect(nextShown(last, revenue, 110_000).amount).toBe(1020);
  expect(nextShown(last, revenue, 111_000).amount).toBe(1022);
});

it('keeps its number when the pace falls too', () => {
  const revenue = { total: 1000, perSecond: 0.000001, updatedAt: 100 };
  const last = { amount: 1005, at: 100_000 };
  expect(nextShown(last, revenue, 100_000).amount).toBe(1005);
});

it('drops a number that is over 1% ahead', () => {
  const revenue = { total: 1000, perSecond: 2, updatedAt: 100 };
  const next = (amount: number) =>
    nextShown({ amount, at: 100_000 }, revenue, 100_000).amount;
  expect(next(1009)).toBe(1009);
  expect(next(1010)).toBe(1010);
  expect(next(1011)).toBe(1000);
});

it('counts at a new pace only from its answer on, not for a pause before', () => {
  // Off screen for five minutes, in which the pace rose to 2 dollars
  const revenue = { total: 1030, perSecond: 2, updatedAt: 400 };
  const next = (amount: number, now: number) =>
    nextShown({ amount, at: 100_000 }, revenue, now).amount;
  expect(next(1000, 400_000)).toBe(1030);
  expect(next(1035, 400_000)).toBe(1035);
  expect(next(1035, 402_000)).toBe(1037);
});

it('does not run over 1% ahead by its own count, where it would drop next', () => {
  const revenue = { total: 1000, perSecond: 2, updatedAt: 100 };
  // After three seconds the limit is 1016.06, and half the pace makes 1018
  let shown = { amount: 1015, at: 100_000 };
  for (const now of [103_000, 103_016, 120_000]) {
    const next = nextShown(shown, revenue, now);
    expect(next.amount).toBeGreaterThanOrEqual(shown.amount);
    expect(next.amount).toBeLessThanOrEqual(revenueAt(revenue, now) * 1.01);
    shown = next;
  }
  // By then the total has caught up
  expect(shown.amount).toBe(1040);
});
