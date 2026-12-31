import type { Decorator } from '@storybook/nextjs-vite';

import { SAMPLE_STATS } from '@/lib/sampleStats';
import { UserbaseContext } from '@/lib/UserbaseContext';

/** Gives a story fixed stats, because UserbaseProvider loads them from the live app. */
export const withStats: Decorator = (Story) => (
  <UserbaseContext
    value={{
      data: SAMPLE_STATS,
      loading: false,
      error: null,
    }}
  >
    <Story />
  </UserbaseContext>
);
