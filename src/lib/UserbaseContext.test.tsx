import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { getDevelopmentStats } from './sampleStats';
import { UserbaseProvider, useUserbaseContext } from './UserbaseContext';

// Next.js inlines the endpoint overrides, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));
vi.mock('./sampleStats', () => ({ getDevelopmentStats: vi.fn() }));

const fetchMock = vi.fn(async (_url: string, init?: RequestInit) =>
  Response.json(
    init?.method === 'POST'
      ? {
          data: {
            ProtocolStats_by_pk: {
              totalRevenueUsd: 22,
              totalTransactions: '33',
              uniqueUsers: 44,
            },
          },
        }
      : { tvl: '11' },
  ),
);

function Stats() {
  const { data, loading } = useUserbaseContext();
  return (
    <p>
      {loading
        ? 'loading'
        : `${data?.tvl} ${data?.totalRevenueUsd} ${data?.totalTransactions} ${data?.uniqueUsers}`}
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
  vi.unstubAllGlobals();
});

it('shows the development figures without requesting the real ones', async () => {
  vi.mocked(getDevelopmentStats).mockReturnValue({
    tvl: '1',
    totalRevenueUsd: '2',
    totalTransactions: 3,
    uniqueUsers: 4,
  });
  renderStats();

  expect(await screen.findByText('1 2 3 4')).toBeTruthy();
  expect(fetchMock).not.toHaveBeenCalled();
});

it('fetches the real figures when there are no development ones', async () => {
  vi.mocked(getDevelopmentStats).mockReturnValue(null);
  renderStats();

  expect(await screen.findByText('11 22 33 44')).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
