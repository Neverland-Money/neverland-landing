import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import '@/app/globals.css';

import { UserbaseContext } from '@/lib/UserbaseContext';

import LeaderboardSection from './LeaderboardSection';
import ProfilesSection from './ProfilesSection';

// next/image reads its settings from process, which a test browser lacks.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

const { innerWidth, innerHeight } = window;
/** What is left of a common phone's screen under the page's header */
const IN_SIGHT = 844 - 72;

beforeEach(() => page.viewport(390, 844));
afterEach(async () => {
  cleanup();
  await page.viewport(innerWidth, innerHeight);
});

it('shows the profile together with all of its themes and titles', () => {
  const { container, getAllByRole } = render(<ProfilesSection />);
  const profile = container.querySelector('[data-snow-ledge]');
  if (!profile) throw new Error('No profile');
  const choices = getAllByRole('button').map((x) => x.getBoundingClientRect());
  const { top, bottom } = profile.getBoundingClientRect();
  expect(choices).toHaveLength(9);
  expect(Math.min(...choices.map((x) => x.top))).toBeGreaterThan(bottom);
  expect(Math.max(...choices.map((x) => x.bottom)) - top).toBeLessThan(
    IN_SIGHT,
  );
});

it('shows the moon together with all groups of winners, in one row', () => {
  const { getByRole, getAllByRole } = render(
    <UserbaseContext
      value={{
        data: null,
        revenue: null,
        tideEnds: null,
        loading: true,
        error: null,
      }}
    >
      <LeaderboardSection />
    </UserbaseContext>,
  );
  const { top } = getByRole('img').getBoundingClientRect();
  const groups = getAllByRole('button').map((x) => x.getBoundingClientRect());
  expect(groups).toHaveLength(4);
  expect(new Set(groups.map((x) => Math.round(x.top))).size).toBe(1);
  expect(Math.max(...groups.map((x) => x.bottom)) - top).toBeLessThan(IN_SIGHT);
});
