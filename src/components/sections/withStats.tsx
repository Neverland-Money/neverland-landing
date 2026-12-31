import type { Decorator } from '@storybook/nextjs-vite';

import { UserbaseContext } from '@/lib/UserbaseContext';

/** Gives a story fixed stats, because UserbaseProvider loads them from the live app. */
export const withStats: Decorator = (Story) => (
  <UserbaseContext.Provider
    value={{
      data: {
        tvl: '1234567.89',
        totalRevenueUsd: '45678.9',
        totalTransactions: 98765,
        uniqueUsers: 4321,
      },
      loading: false,
      error: null,
      refetch: async () => undefined,
    }}
  >
    <Story />
  </UserbaseContext.Provider>
);
