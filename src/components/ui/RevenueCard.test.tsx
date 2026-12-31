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
  expect(document.querySelector('.sr-only')?.textContent).not.toMatch(/\d/);
});

it('counts up with four decimals while it is in view', async () => {
  render(<RevenueCard revenue={revenueNow(1_234_567, 1000)} />);
  expect(shown()).toMatch(/^\$\d,\d{3},\d{3}\.\d{4}$/);

  const before = amount();
  expect(before).toBeGreaterThanOrEqual(1_234_567);
  await vi.waitFor(() => expect(amount()).toBeGreaterThan(before));
});

it('tells screen readers the amount on screen, not the last known one', () => {
  const updatedAt = Date.now() / 1000 - 60;
  render(<RevenueCard revenue={{ total: 1000, perSecond: 10, updatedAt }} />);
  const spoken = Number(
    document.querySelector('.sr-only')?.textContent?.replace(/[$,]/g, ''),
  );
  expect(spoken).toBeGreaterThanOrEqual(1600);
  expect(spoken).toBeLessThanOrEqual(amount());
});

it('never goes down when a refresh brings a lower total', async () => {
  const { rerender } = render(<RevenueCard revenue={revenueNow(1000, 1)} />);
  rerender(<RevenueCard revenue={revenueNow(900, 1)} />);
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
  const { container } = render(<RevenueCard revenue={revenueNow(900, 1)} />);
  expect(amount(container)).toBeGreaterThanOrEqual(1000);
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
  render(<RevenueCard revenue={revenueNow(900)} />);
  expect(shown()).toBe('$900.0000');
});

it('makes room for another digit', () => {
  const { rerender } = render(<RevenueCard revenue={revenueNow(999_999)} />);
  rerender(<RevenueCard revenue={revenueNow(1_000_000)} />);
  expect(shown()).toBe('$1,000,000.0000');
});

it('stands still with reduced motion', async () => {
  isStill = true;
  render(<RevenueCard revenue={revenueNow(1000, 1000)} />);
  const before = shown();
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(shown()).toBe(before);
});
