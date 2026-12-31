import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { SAMPLE_STATS } from '@/lib/sampleStats';
import { UserbaseContext } from '@/lib/UserbaseContext';

import Home from './page';

// Next.js inlines its settings, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const stats = {
  data: SAMPLE_STATS,
  revenue: null,
  tideEnds: null,
  loading: false,
  error: null,
};

it('has a place for every anchor that links use', () => {
  render(<Home />, {
    wrapper: ({ children }) => (
      <UserbaseContext value={stats}>{children}</UserbaseContext>
    ),
  });
  for (const id of [
    'about',
    'features',
    'explore',
    'stats',
    'security',
    'faq',
    'profiles',
    'leaderboard',
  ]) {
    expect(document.getElementById(id), id).not.toBeNull();
  }
  // Those of version 1 lead to the sections that came instead
  const after = (id: string) =>
    document.getElementById(id)?.nextElementSibling?.id;
  expect(after('partners')).toBe('info');
  expect(after('contact')).toBe('leaderboard');
});
