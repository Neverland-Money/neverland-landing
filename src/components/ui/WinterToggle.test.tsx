import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { toggleWinter, useWinter, WINTER_OFF_KEY } from '@/lib/winter';
import { useWrappedPhase } from '@/lib/wrapped';
import { trackEvent } from '@/utils/analytics';

import { WinterToggle } from './WinterToggle';

vi.mock('@/utils/analytics', () => ({
  trackEvent: vi.fn(),
  EventNames: { BUTTON_CLICK: 'button_click' },
}));

/** Whether winter was on, for every render so far */
let renders: boolean[];

function HomePage() {
  renders.push(useWinter().isOn);
  return <WinterToggle />;
}

/** Another page only knows the season, from the header's link to Wrapped. */
function OtherPage() {
  return <p>{useWrappedPhase()}</p>;
}

const toggle = () => screen.queryByRole('button', { name: 'Winter theme' });
const isPressed = () => toggle()?.getAttribute('aria-pressed') === 'true';

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2027, 0, 7, 23, 0) });
  localStorage.clear();
  renders = [];
});

afterEach(() => {
  // The season outlives a test, and only its end clears it.
  vi.setSystemTime(new Date(2028, 0, 1));
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('turns winter off and on again, and remembers it', () => {
  render(<HomePage />);
  expect(isPressed()).toBe(true);

  fireEvent.click(screen.getByRole('button'));
  expect(isPressed()).toBe(false);
  expect(renders.at(-1)).toBe(false);
  expect(localStorage.getItem(WINTER_OFF_KEY)).not.toBeNull();
  expect(trackEvent).toHaveBeenLastCalledWith(
    'button_click',
    expect.objectContaining({ action: 'off' }),
  );

  fireEvent.click(screen.getByRole('button'));
  expect(isPressed()).toBe(true);
  expect(renders.at(-1)).toBe(true);
  expect(localStorage.getItem(WINTER_OFF_KEY)).toBeNull();
});

it('never shows winter to a visitor who comes from another page with it off', () => {
  render(<OtherPage />);
  localStorage.setItem(WINTER_OFF_KEY, '1');
  render(<HomePage />);
  expect(isPressed()).toBe(false);
  expect(renders).not.toContain(true);
});

it('follows a choice made in another tab', () => {
  render(<HomePage />);
  localStorage.setItem(WINTER_OFF_KEY, '1');
  act(() => {
    window.dispatchEvent(new StorageEvent('storage'));
  });
  expect(isPressed()).toBe(false);
});

it.each([
  { problem: 'is blocked', failing: ['getItem', 'setItem', 'removeItem'] },
  { problem: 'is full', failing: ['setItem'] },
] as const)('still works when storage $problem', ({ failing }) => {
  for (const name of failing) {
    vi.spyOn(Storage.prototype, name).mockImplementation(() => {
      throw new Error('Storage does not work');
    });
  }
  const { unmount } = render(<HomePage />);
  fireEvent.click(screen.getByRole('button'));
  expect(isPressed()).toBe(false);

  // Until the visitor leaves, and not just this page
  unmount();
  render(<HomePage />);
  expect(isPressed()).toBe(false);
  act(toggleWinter);
  expect(isPressed()).toBe(true);

  // Later choices from other tabs count, but not what else they store
  vi.restoreAllMocks();
  localStorage.setItem(WINTER_OFF_KEY, '1');
  const store = (key: string) =>
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key }));
    });
  store('something-else');
  expect(isPressed()).toBe(true);
  store(WINTER_OFF_KEY);
  expect(isPressed()).toBe(false);
});

it('leaves with the season', () => {
  render(<HomePage />);
  expect(toggle()).not.toBeNull();

  act(() => vi.advanceTimersByTime(60 * 60 * 1000));
  expect(toggle()).toBeNull();
  expect(renders.at(-1)).toBe(false);
});
