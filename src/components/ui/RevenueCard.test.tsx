import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RevenueCard } from './RevenueCard';

// Next.js inlines the endpoint overrides, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

let isStill = false;
vi.mock('@/components/hooks/useReducedMotion', () => ({
  useReducedMotion: () => isStill,
}));

const revenueNow = (total: number, perSecond = 0) => ({
  total,
  perSecond,
  updatedAt: Date.now() / 1000,
});
const shown = (container: ParentNode = document) =>
  container.querySelector('[aria-hidden="true"]')?.textContent ?? '';
const amount = (container?: ParentNode) =>
  Number(shown(container).replace(/[$,]/g, ''));
const spoken = () => document.querySelector('.sr-only')?.textContent;

beforeEach(() => {
  isStill = false;
  sessionStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

it('shows a blurred placeholder, and no number, without a figure', () => {
  render(<RevenueCard revenue={null} />);
  expect(screen.getByText('$0,000,000.0000')).toBeTruthy();
  expect(spoken()).not.toMatch(/\d/);
});

it.each([0, -5, Number.NaN, Number.NEGATIVE_INFINITY])(
  'keeps a total of %d blurred',
  (total) => {
    render(<RevenueCard revenue={revenueNow(total)} />);
    expect(screen.getByText('$0,000,000.0000')).toBeTruthy();
    expect(spoken()).not.toMatch(/\d/);
  },
);

it('counts up with four decimals while it is in view', async () => {
  render(<RevenueCard revenue={revenueNow(1_234_567, 1000)} />);
  expect(shown()).toMatch(/^\$\d,\d{3},\d{3}\.\d{4}$/);

  const before = amount();
  expect(before).toBeGreaterThanOrEqual(1_234_567);
  await vi.waitFor(() => expect(amount()).toBeGreaterThan(before));
});

it('gives screen readers the dollars on screen while they count up', async () => {
  render(<RevenueCard revenue={revenueNow(1000, 100)} />);
  expect(spoken()).toBe(shown().split('.')[0]);

  // The first change can also come from the start of the count
  for (let change = 1; change <= 2; change++) {
    const before = spoken();
    await vi.waitFor(() => expect(spoken()).not.toBe(before));
    expect(spoken()).toBe(shown().split('.')[0]);
  }
});

it('never goes down when a refresh brings a lower total', async () => {
  const { rerender } = render(<RevenueCard revenue={revenueNow(1000, 1)} />);
  rerender(<RevenueCard revenue={revenueNow(995, 1)} />);
  const before = amount();
  expect(before).toBeGreaterThanOrEqual(1000);
  await vi.waitFor(() => expect(amount()).toBeGreaterThan(before));

  rerender(<RevenueCard revenue={revenueNow(1100, 1)} />);
  expect(amount()).toBeGreaterThanOrEqual(1100);
});

it.each([
  ['a reload', () => window.dispatchEvent(new Event('pagehide'))],
  ['a visit to another page', cleanup],
])('never shows less after %s', (_name, leave) => {
  render(<RevenueCard revenue={revenueNow(1000, 1)} />);
  leave();
  const { container } = render(<RevenueCard revenue={revenueNow(995, 1)} />);
  expect(amount(container)).toBeGreaterThanOrEqual(1000);
});

it.each([
  ['was hidden meanwhile', true],
  ['slept meanwhile', false],
])(
  'starts afresh after a day without answers when it %s',
  async (_name, isHidden) => {
    const start = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start);
    const { rerender } = render(
      <RevenueCard revenue={revenueNow(1000, 0.01)} />,
    );
    // It has counted on at a pace that was no longer true
    clock.mockReturnValue(start + 90_000_000);
    await vi.waitFor(() => expect(amount()).toBe(1900));

    if (isHidden) rerender(<RevenueCard revenue={null} />);
    rerender(<RevenueCard revenue={revenueNow(1200, 0.002)} />);
    expect(amount()).toBe(1200);
  },
);

it('starts afresh when the visitor comes back after a day', () => {
  const start = Date.now();
  const clock = vi.spyOn(Date, 'now').mockReturnValue(start);
  const { unmount } = render(<RevenueCard revenue={revenueNow(1000, 0.01)} />);
  unmount();
  clock.mockReturnValue(start + 90_000_000);
  render(<RevenueCard revenue={revenueNow(995, 0.01)} />);
  expect(amount()).toBe(995);
});

it('shows the latest total when the browser blocks storage', () => {
  for (const name of ['getItem', 'setItem'] as const) {
    vi.spyOn(Storage.prototype, name).mockImplementation(() => {
      throw new Error('blocked');
    });
  }
  const { unmount } = render(<RevenueCard revenue={revenueNow(1000)} />);
  expect(shown()).toBe('$1,000.0000');
  unmount();
  render(<RevenueCard revenue={revenueNow(995)} />);
  expect(shown()).toBe('$995.0000');
});

it('makes room for another digit', () => {
  const { rerender } = render(<RevenueCard revenue={revenueNow(999_999)} />);
  rerender(<RevenueCard revenue={revenueNow(1_000_000)} />);
  expect(shown()).toBe('$1,000,000.0000');
});

it('stands still with reduced motion, except for a refresh', async () => {
  isStill = true;
  const { rerender } = render(<RevenueCard revenue={revenueNow(1000, 1000)} />);
  const before = shown();
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(shown()).toBe(before);

  rerender(<RevenueCard revenue={revenueNow(5000)} />);
  expect(shown()).toBe('$5,000.0000');
  expect(spoken()).toBe('$5,000');
});

it('keeps its number when it counts again after a refresh at rest', async () => {
  isStill = true;
  const start = Date.now();
  const clock = vi.spyOn(Date, 'now').mockReturnValue(start);
  const { rerender } = render(<RevenueCard revenue={revenueNow(1005)} />);

  // Five minutes later, a lower total arrives at a pace that would add 6 dollars
  clock.mockReturnValue(start + 300_000);
  const revenue = revenueNow(1000, 0.04);
  rerender(<RevenueCard revenue={revenue} />);
  const refreshed = amount();
  expect(refreshed).toBeGreaterThanOrEqual(1005);
  expect(refreshed).toBeLessThanOrEqual(1010);

  isStill = false;
  clock.mockReturnValue(start + 300_016);
  rerender(<RevenueCard revenue={revenue} />);
  await new Promise(requestAnimationFrame);
  expect(amount()).toBeGreaterThanOrEqual(refreshed);
});
