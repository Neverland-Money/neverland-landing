import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { useWrappedPhase, WRAPPED_ANSWER_KEY } from '@/lib/wrapped';

import { WrappedNotice } from './WrappedNotice';

// next/image reads its settings from process, which a test browser lacks.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));
vi.mock('@/utils/analytics', () => ({
  trackEvent: vi.fn(),
  EventNames: { BUTTON_CLICK: 'button_click' },
}));

function Phase() {
  return <output>{useWrappedPhase()}</output>;
}

const renderPage = () =>
  render(
    <>
      <WrappedNotice />
      <Phase />
    </>,
  );

const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const phase = () => screen.getByRole('status').textContent;
const card = () => screen.queryByRole('link', { name: 'See My Year' });

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2027, 0, 7, 23, 0) });
  localStorage.clear();
});

afterEach(() => {
  // The phase outlives a test, and only the end of the season clears it.
  vi.setSystemTime(new Date(2028, 0, 1));
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('shows the card at once', () => {
  renderPage();
  expect(card()?.getAttribute('href')).toBe('https://wrapped.neverland.money');
  expect(phase()).toBe('card');
});

it.each([
  ['closing it', () => screen.getByRole('button', { name: /close/i })],
  ['opening Wrapped', () => screen.getByText('See My Year')],
])('remembers %s', (_, control) => {
  renderPage();
  const target = control();
  target.addEventListener('click', (event) => event.preventDefault());
  fireEvent.click(target);

  expect(card()).toBeNull();
  expect(phase()).toBe('answered');
  expect(localStorage.getItem(WRAPPED_ANSWER_KEY)).not.toBeNull();
});

it('stays away once this browser has answered', () => {
  localStorage.setItem(WRAPPED_ANSWER_KEY, '1');
  renderPage();
  expect(card()).toBeNull();
  expect(phase()).toBe('answered');
});

it('follows an answer given in another tab', () => {
  renderPage();
  localStorage.setItem(WRAPPED_ANSWER_KEY, '1');
  act(() => {
    window.dispatchEvent(new StorageEvent('storage'));
  });
  expect(phase()).toBe('answered');
});

it('still closes when the browser blocks storage', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  renderPage();
  fireEvent.click(screen.getByRole('button', { name: /close/i }));
  expect(phase()).toBe('answered');
});

it('ends after January 7, even on a page left open', () => {
  renderPage();
  expect(card()).not.toBeNull();

  pass(60 * 60 * 1000);
  expect(card()).toBeNull();
  expect(phase()).toBe('off');
});
