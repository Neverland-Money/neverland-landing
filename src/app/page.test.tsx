import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import './globals.css';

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

const renderHome = () =>
  render(<Home />, {
    wrapper: ({ children }) => (
      <UserbaseContext value={stats}>{children}</UserbaseContext>
    ),
  });

const { innerWidth, innerHeight } = window;
afterEach(() => page.viewport(innerWidth, innerHeight));

it('has a place for every anchor that links use', () => {
  renderHome();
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

it.each([390, 820, 1024])(
  'lets the header cover no heading that a link leads to, %i pixels wide',
  async (width) => {
    await page.viewport(width, 844);
    renderHome();
    // Where the sections are once they have faded in
    const still = document.createElement('style');
    still.textContent = '* { transform: none !important }';
    document.body.append(still);

    const headings = [...document.querySelectorAll('h2')];
    for (const id of [
      'partners',
      'about',
      'features',
      'explore',
      'security',
      'faq',
      'profiles',
      'contact',
      'leaderboard',
    ]) {
      const target = document.getElementById(id);
      if (!target) throw new Error(`No ${id}`);
      const { top } = target.getBoundingClientRect();
      const margin = Number.parseFloat(
        getComputedStyle(target).scrollMarginTop,
      );
      const heading = headings
        .map((element) => element.getBoundingClientRect().top)
        .find((at) => at >= top);
      // The header is 70 pixels high
      expect((heading ?? 0) - top + margin, id).toBeGreaterThan(80);
    }
    still.remove();
  },
);
