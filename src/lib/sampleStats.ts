/** Made-up figures for stories and local development. Never real ones. */
export const SAMPLE_STATS = {
  tvl: '8235654',
  totalRevenueUsd: '3756267',
  totalTransactions: 1284350,
  uniqueUsers: 27640,
};

/**
 * What `pnpm dev` shows, so the real figures stay off screen while working on
 * the page. Null in a production build, or once either endpoint is set.
 */
export function getDevelopmentStats() {
  return process.env.NODE_ENV === 'development' &&
    !process.env.NEXT_PUBLIC_TVL_ENDPOINT &&
    !process.env.NEXT_PUBLIC_ENVIO_GRAPHQL_URL
    ? SAMPLE_STATS
    : null;
}
