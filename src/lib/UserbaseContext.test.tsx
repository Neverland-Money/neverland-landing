import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { getDevelopmentStats } from './sampleStats';
import {
  hasStatValue,
  UserbaseProvider,
  useUserbaseContext,
} from './UserbaseContext';

// Next.js inlines the endpoint overrides, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));
vi.mock('./sampleStats', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./sampleStats')>()),
  getDevelopmentStats: vi.fn(),
}));

let isRevenueDown = false;
let areTidesDown = false;
let areTidesMissing = false;
let areDepositsStuck = false;

const revenueStats = () => ({
  protocolRevenueUsd: 100,
  supplyRevenueUsd: 200,
  updatedAt: Math.floor(Date.now() / 1000),
});

const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
  if (url.includes('/protocol/snapshot')) {
    return isRevenueDown
      ? new Response(null, { status: 500 })
      : Response.json({
          ProtocolStats_by_pk: revenueStats(),
          unclaimedUsd: 5,
        });
  }
  if (String(init?.body).includes('LiveRevenue')) {
    return Response.json({
      data: {
        MintedToTreasury: [{ timestamp: 0 }],
        ProtocolStats_by_pk: revenueStats(),
        Reserve: [
          {
            decimals: 0,
            lastUpdateTimestamp: revenueStats().updatedAt,
            lifetimeSuppliersInterestEarned: '1',
            priceInUsd: 1,
            reserveFactor: '0',
            totalScaledDebt: '1',
            variableBorrowIndex: '1000000000000000000000000000',
            variableBorrowRate: '1000000000000000000000000000',
          },
        ],
      },
    });
  }
  if (String(init?.body).includes('ProtocolStatsSnapshot')) {
    return Response.json({
      data: { ProtocolStatsSnapshot: [{ totalRevenueUsd: 290 }] },
    });
  }
  if (String(init?.body).includes('LeaderboardEpoch')) {
    if (areTidesMissing) return Response.json({ data: null });
    return areTidesDown
      ? new Response(null, { status: 500 })
      : Response.json({
          data: { LeaderboardEpoch: [{ endTime: null, scheduledEndTime: 60 }] },
        });
  }
  if (areDepositsStuck && init?.method !== 'POST') {
    return new Promise<Response>((_, reject) => {
      init?.signal?.addEventListener('abort', () =>
        reject(init.signal?.reason),
      );
    });
  }
  return Response.json(
    init?.method === 'POST'
      ? {
          data: {
            ProtocolStats_by_pk: {
              totalRevenueUsd: 22,
              totalTransactions: '33',
              uniqueUsers: 44,
              totalSelfRepayCount: 55,
            },
          },
        }
      : { tvl: '11' },
  );
});

function Stats() {
  const { data, revenue, tideEnds, loading } = useUserbaseContext();
  return (
    <p
      data-testid='stats'
      data-revenue={revenue?.total.toFixed(2)}
      data-tides={tideEnds?.join()}
    >
      {loading
        ? 'loading'
        : `${data?.tvl} ${data?.totalRevenueUsd} ${data?.totalTransactions} ${data?.uniqueUsers} ${data?.totalSelfRepayCount}`}
    </p>
  );
}

const renderStats = () =>
  render(
    <UserbaseProvider>
      <Stats />
    </UserbaseProvider>,
  );

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  isRevenueDown = false;
  areTidesDown = false;
  areTidesMissing = false;
  areDepositsStuck = false;
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('shows the development figures, and only the growth of real revenue', async () => {
  vi.mocked(getDevelopmentStats).mockReturnValue({
    tvl: '1',
    totalRevenueUsd: '2',
    totalTransactions: 3,
    uniqueUsers: 4,
    totalSelfRepayCount: 5,
  });
  renderStats();

  expect(await screen.findByText('1 2 3 4 5')).toBeTruthy();
  // From 290 to 305
  await vi.waitFor(() =>
    expect(screen.getByTestId('stats').dataset.revenue).toBe('17.00'),
  );
  for (const [url, init] of fetchMock.mock.calls) {
    expect(url).not.toContain('/tvl');
    expect(String(init?.body)).not.toContain('ProtocolOverview');
  }
});

it('fetches the real figures when there are no development ones', async () => {
  vi.mocked(getDevelopmentStats).mockReturnValue(null);
  renderStats();

  expect(await screen.findByText('11 22 33 44 55')).toBeTruthy();
  await vi.waitFor(() =>
    expect(screen.getByTestId('stats').dataset.revenue).toBe('305.00'),
  );
  await vi.waitFor(() =>
    expect(screen.getByTestId('stats').dataset.tides).toBe('60000'),
  );
  expect(fetchMock).toHaveBeenCalledTimes(5);
});

it('keeps the other figures when the revenue request fails', async () => {
  vi.mocked(getDevelopmentStats).mockReturnValue(null);
  const logError = vi.spyOn(console, 'error').mockReturnValue();
  isRevenueDown = true;
  renderStats();

  expect(await screen.findByText('11 22 33 44 55')).toBeTruthy();
  await vi.waitFor(() => expect(logError).toHaveBeenCalled());
  expect(screen.getByTestId('stats').dataset.revenue).toBeUndefined();
});

it('hides the revenue after a day without a new answer, until one arrives', async () => {
  vi.useFakeTimers();
  vi.mocked(getDevelopmentStats).mockReturnValue(null);
  vi.spyOn(console, 'error').mockReturnValue();
  const minutesLater = (minutes: number) =>
    act(() => vi.advanceTimersByTimeAsync(minutes * 60_000));
  const revenue = () => screen.getByTestId('stats').dataset.revenue;
  renderStats();
  await minutesLater(0);
  expect(revenue()).toBe('305.00');

  isRevenueDown = true;
  await minutesLater(24 * 60);
  expect(revenue()).toBe('305.00');
  await minutesLater(5);
  expect(revenue()).toBeUndefined();

  isRevenueDown = false;
  await minutesLater(5);
  expect(revenue()).toBe('305.00');
});

it('shows the other figures when the deposits never arrive', async () => {
  vi.mocked(getDevelopmentStats).mockReturnValue(null);
  vi.spyOn(console, 'error').mockReturnValue();
  const patience = new AbortController();
  vi.spyOn(AbortSignal, 'timeout').mockReturnValue(patience.signal);
  areDepositsStuck = true;
  renderStats();
  await vi.waitFor(() =>
    expect(screen.getByTestId('stats').dataset.tides).toBe('60000'),
  );
  expect(screen.getByText('loading')).toBeTruthy();

  patience.abort();
  expect(await screen.findByText('undefined 22 33 44 55')).toBeTruthy();
});

it('leaves the Tides empty, not unknown, when their request fails', async () => {
  vi.mocked(getDevelopmentStats).mockReturnValue(null);
  vi.spyOn(console, 'error').mockReturnValue();
  areTidesDown = true;
  renderStats();

  expect(await screen.findByText('11 22 33 44 55')).toBeTruthy();
  await vi.waitFor(() =>
    expect(screen.getByTestId('stats').dataset.tides).toBe(''),
  );
});

it('keeps the Tides it knows when a later answer fails or lacks them', async () => {
  vi.useFakeTimers();
  vi.mocked(getDevelopmentStats).mockReturnValue(null);
  vi.spyOn(console, 'error').mockReturnValue();
  const hoursLater = (hours: number) =>
    act(() => vi.advanceTimersByTimeAsync(hours * 3_600_000));
  const tides = () => screen.getByTestId('stats').dataset.tides;
  renderStats();
  await hoursLater(0);
  expect(tides()).toBe('60000');

  areTidesDown = true;
  await hoursLater(1);
  expect(tides()).toBe('60000');
  areTidesMissing = true;
  await hoursLater(1);
  expect(tides()).toBe('60000');
});

it.each([
  null,
  undefined,
  '',
  'n/a',
  '12invalid',
  '1,234',
  Number.NaN,
  Number.POSITIVE_INFINITY,
  0,
  '0',
  -5,
  '-5',
])('keeps %o blurred', (value) => {
  expect(hasStatValue(value)).toBe(false);
});

it.each([12, 0.5, '12', '0.5'])('shows %o as a figure', (value) => {
  expect(hasStatValue(value)).toBe(true);
});
