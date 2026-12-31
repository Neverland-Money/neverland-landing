import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { SAMPLE_STATS } from '@/lib/sampleStats';
import { UserbaseContext } from '@/lib/UserbaseContext';

import FAQSection from './FAQSection';
import FeaturesSection from './FeaturesSection';
import { FAQ_TOPICS } from './faqTopics';
import HowItWorksSection from './HowItWorksSection';
import InfoGridSection from './InfoGridSection';
import LeaderboardSection from './LeaderboardSection';
import ProfilesSection from './ProfilesSection';

// Next.js inlines the endpoint overrides, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

let isStill = false;
vi.mock('@/components/hooks/useReducedMotion', () => ({
  useReducedMotion: () => isStill,
}));
vi.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: () => undefined, inView: true }),
}));

const isPressed = (name: string | RegExp) =>
  screen.getByRole('button', { name }).getAttribute('aria-pressed') === 'true';

beforeEach(() => {
  isStill = false;
});

afterEach(() => {
  vi.useRealTimers();
});

it('meets every character once before the first one returns', () => {
  render(<InfoGridSection />);
  const button = screen.getByRole('button', { name: 'Meet another' });
  const currentName = () =>
    document.querySelector('[aria-live="polite"]')?.textContent;

  const names = Array.from({ length: 4 }, () => {
    const name = currentName();
    fireEvent.click(button);
    return name;
  });
  expect(new Set(names).size).toBe(4);
  expect(currentName()).toBe(names[0]);
});

it.each([
  ['shows the number of repayments', 1234, false, true],
  ['keeps it blurred while it loads', 1234, true, false],
  ['keeps it blurred without a number', undefined, false, false],
  ['keeps it blurred at zero', 0, false, false],
])('%s', (_name, totalSelfRepayCount, loading, isShown) => {
  render(
    <UserbaseContext
      value={{
        data: { ...SAMPLE_STATS, totalSelfRepayCount },
        revenue: null,
        tideEnds: null,
        loading,
        error: null,
      }}
    >
      <FeaturesSection />
    </UserbaseContext>,
  );
  const line = screen.getByText(/repayments so far/);
  const hidden = line.querySelector('[aria-hidden="true"]');
  expect(hidden === null).toBe(isShown);
  expect(line.textContent?.includes('1,234 repayments so far')).toBe(isShown);
});

it('moves through the steps until someone picks one', () => {
  vi.useFakeTimers();
  render(<HowItWorksSection />);
  expect(isPressed(/Step 1/)).toBe(true);

  act(() => vi.advanceTimersByTime(3200));
  expect(isPressed(/Step 2/)).toBe(true);
  act(() => vi.advanceTimersByTime(4 * 3200));
  expect(isPressed(/Step 1/)).toBe(true);

  fireEvent.click(screen.getByRole('button', { name: /Step 4/ }));
  act(() => vi.advanceTimersByTime(3200));
  expect(isPressed(/Step 4/)).toBe(true);
});

it('keeps the steps still with reduced motion', () => {
  isStill = true;
  vi.useFakeTimers();
  render(<HowItWorksSection />);
  act(() => vi.advanceTimersByTime(3200));
  expect(isPressed(/Step 1/)).toBe(true);
});

it('opens the first question of the topic someone picks', () => {
  render(<FAQSection />);
  const [first, second] = FAQ_TOPICS;
  expect(screen.getByText(first.items[0].answer)).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: second.name }));
  expect(isPressed(second.name)).toBe(true);
  expect(isPressed(first.name)).toBe(false);
  expect(screen.queryByText(first.items[0].question)).toBeNull();
  expect(screen.getByText(second.items[0].answer)).toBeTruthy();

  const question = screen.getByRole('button', {
    name: second.items[0].question,
  });
  fireEvent.click(question);
  expect(question.getAttribute('aria-expanded')).toBe('false');
});

it('dresses the example profile in the theme and title someone picks', () => {
  render(<ProfilesSection />);
  expect(screen.getByText('Example profile')).toBeTruthy();
  expect(screen.getByText('Tide Rider Emmett')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Pirate Captain' }));
  expect(screen.getByText('Pirate Captain Emmett')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Pirate’s Bay' }));
  // Once in the swatch and once behind the profile
  expect(document.querySelectorAll('img[src*="pirates-bay"]')).toHaveLength(2);
});

const renderLeaderboard = (tideEnds: number[] | null) =>
  render(
    <UserbaseContext
      value={{
        data: null,
        revenue: null,
        tideEnds,
        loading: false,
        error: null,
      }}
    >
      <LeaderboardSection />
    </UserbaseContext>,
  );

it('counts down to the end of the Tide once the schedule is known', () => {
  const isHidden = () =>
    screen
      .getByText('Next full moon in')
      .parentElement?.getAttribute('aria-hidden');
  const { unmount } = renderLeaderboard(null);
  expect(isHidden()).toBe('true');
  unmount();

  renderLeaderboard([Date.now() + 5.5 * 86_400_000]);
  expect(isHidden()).toBe('false');
  expect(screen.getByText('5')).toBeTruthy();
  expect(screen.getByText('days')).toBeTruthy();
});

it('lights up as many stars as the picked group has winners', () => {
  renderLeaderboard([]);
  const ring = screen.getByRole('img', { name: /100 stars/ });
  const litStars = () => ring.querySelectorAll('path[opacity="1"]').length;
  expect(litStars()).toBe(100);

  const groups = within(
    screen.getByRole('group', { name: 'Winners by leaderboard rank' }),
  ).getAllByRole('button');
  for (const group of groups) {
    fireEvent.click(group);
    expect(litStars()).toBe(Number.parseInt(group.textContent ?? '', 10));
  }

  fireEvent.click(groups[groups.length - 1]);
  expect(litStars()).toBe(100);
});
