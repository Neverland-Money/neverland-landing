import { expect, it, vi } from 'vitest';

import { queryIndexer } from '@/utils/queryIndexer';

import {
  fetchSampleRevenue,
  getDevelopmentStats,
  SAMPLE_STATS,
} from './sampleStats';

// A test browser has no process, which Next.js replaces while it builds.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));
vi.mock('./liveRevenue', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./liveRevenue')>()),
  fetchRevenue: async () => ({ total: 500, perSecond: 2, updatedAt: 1000 }),
}));
vi.mock('@/utils/queryIndexer', () => ({ queryIndexer: vi.fn() }));

it('shows made-up figures in development', () => {
  expect(getDevelopmentStats('development')).toBe(SAMPLE_STATS);
});

it.each(['production', 'test'] as const)('never shows them in %s', (mode) => {
  expect(getDevelopmentStats(mode)).toBeNull();
});

it.each([
  'NEXT_PUBLIC_TVL_ENDPOINT',
  'NEXT_PUBLIC_ENVIO_GRAPHQL_URL',
  'NEXT_PUBLIC_REVENUE_ENDPOINT',
])('makes way for live figures once %s is set', (name) => {
  process.env[name] = 'https://example.com';
  expect(getDevelopmentStats('development')).toBeNull();
  delete process.env[name];
});

it('grows the made-up total by what the protocol really earned', async () => {
  vi.mocked(queryIndexer).mockResolvedValue({
    ProtocolStatsSnapshot: [{ totalRevenueUsd: '480' }],
  });
  expect(await fetchSampleRevenue('1000')).toEqual({
    total: 1020,
    perSecond: 2,
    updatedAt: 1000,
  });
});

it.each([
  ['nothing', null],
  ['no earlier total', { ProtocolStatsSnapshot: [] }],
  ['a null one', { ProtocolStatsSnapshot: [{ totalRevenueUsd: null }] }],
  [
    'zero, as it starts over',
    { ProtocolStatsSnapshot: [{ totalRevenueUsd: 0 }] },
  ],
  [
    'one without end',
    { ProtocolStatsSnapshot: [{ totalRevenueUsd: '1e309' }] },
  ],
  [
    'one that is no number',
    { ProtocolStatsSnapshot: [{ totalRevenueUsd: true }] },
  ],
])(
  'never shows the real total when the indexer has %s',
  async (_name, data) => {
    vi.mocked(queryIndexer).mockResolvedValue(data);
    await expect(fetchSampleRevenue('1000')).rejects.toThrow();
  },
);
