import { queryIndexer } from '@/utils/queryIndexer';

import { fetchRevenue, type LiveRevenue, readFigures } from './liveRevenue';

/** Made-up figures for stories and local development. Never real ones. */
export const SAMPLE_STATS = {
  tvl: '8235654',
  totalRevenueUsd: '3756267',
  totalTransactions: 1284350,
  uniqueUsers: 27640,
  totalSelfRepayCount: 6180,
};

/** The pace in stories, which make no requests. */
export const SAMPLE_REVENUE_PER_SECOND = 0.0125;

/** From when on the made-up total grows by what the protocol really earns. */
const SAMPLE_START = Date.UTC(2026, 11, 31) / 1000;

const START_QUERY = `query RevenueAtSampleStart {
  ProtocolStatsSnapshot(
    where: { timestamp: { _lte: ${SAMPLE_START} } }
    order_by: { timestamp: desc }
    limit: 1
  ) {
    totalRevenueUsd
  }
}`;

/**
 * What `pnpm dev` shows, so the real figures stay off screen while working on
 * the page. Null in a production build, or once any endpoint is set.
 */
export function getDevelopmentStats(mode = process.env.NODE_ENV) {
  // Spelled out, so that a production build leaves the figures out altogether
  if (process.env.NODE_ENV === 'production') return null;
  return mode === 'development' &&
    !process.env.NEXT_PUBLIC_TVL_ENDPOINT &&
    !process.env.NEXT_PUBLIC_ENVIO_GRAPHQL_URL &&
    !process.env.NEXT_PUBLIC_REVENUE_ENDPOINT
    ? SAMPLE_STATS
    : null;
}

/**
 * Counts like the live page, at the same pace and also after a reload, but from
 * a made-up total. It starts a little above the sample, because the indexer's
 * total at the start lacks what was not booked yet.
 */
export async function fetchSampleRevenue(
  sampleTotal: string,
): Promise<LiveRevenue> {
  const [revenue, data] = await Promise.all([
    fetchRevenue(),
    queryIndexer(START_QUERY),
  ]);
  const start = readFigures(
    data?.ProtocolStatsSnapshot?.[0],
    'totalRevenueUsd',
  )?.totalRevenueUsd;
  // Without it, or with a zero from an indexer that starts over, the real total
  // would end up on screen
  if (!start) throw new Error('The indexer has no total to start from');
  return { ...revenue, total: Number(sampleTotal) + revenue.total - start };
}
