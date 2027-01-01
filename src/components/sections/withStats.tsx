import type { Decorator } from '@storybook/nextjs-vite';

import { SAMPLE_REVENUE_PER_SECOND, SAMPLE_STATS } from '@/lib/sampleStats';
import { UserbaseContext } from '@/lib/UserbaseContext';

/** Gives a story fixed stats, because UserbaseProvider loads them from the live app. */
export const withStats: Decorator = (Story) => (
  <UserbaseContext
    value={{
      data: SAMPLE_STATS,
      revenue: {
        total: Number(SAMPLE_STATS.totalRevenueUsd),
        perSecond: SAMPLE_REVENUE_PER_SECOND,
        updatedAt: Date.now() / 1000,
      },
      tideEnds: [Date.now() + 22.5 * 86_400_000],
      loading: false,
      error: null,
    }}
  >
    <Story />
  </UserbaseContext>
);
