import { render, screen, waitFor } from '@testing-library/react';
import { Profiler } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { CustomScrollIndicator } from './CustomScrollIndicator';

afterEach(() => {
  vi.restoreAllMocks();
  window.scrollTo(0, 0);
});

it('follows the page without rendering again', async () => {
  const onRender = vi.fn();
  render(
    <Profiler id='scrollbar' onRender={onRender}>
      <div style={{ height: 4000 }} />
      <CustomScrollIndicator />
    </Profiler>,
  );
  const bar = screen.getByRole('scrollbar');
  const thumb = bar.firstElementChild;
  const top = thumb?.getBoundingClientRect().top ?? 0;
  expect(bar.getAttribute('aria-valuenow')).toBe('0');
  onRender.mockClear();

  window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2);
  await waitFor(() => expect(bar.getAttribute('aria-valuenow')).toBe('50'));
  expect(thumb?.getBoundingClientRect().top).toBeGreaterThan(top + 50);
  expect(onRender).not.toHaveBeenCalled();
});

it('follows a page that grows while it stands still', async () => {
  const page = (height: number) => (
    <>
      <div style={{ height }} />
      <CustomScrollIndicator />
    </>
  );
  const { rerender } = render(page(4000));
  const bar = screen.getByRole('scrollbar');
  const thumb = bar.firstElementChild;
  window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2);
  await waitFor(() => expect(bar.getAttribute('aria-valuenow')).toBe('50'));
  const height = thumb?.getBoundingClientRect().height ?? 0;

  // As when a question opens further down
  rerender(page(8000));
  await waitFor(() =>
    expect(Number(bar.getAttribute('aria-valuenow'))).toBeLessThan(30),
  );
  expect(thumb?.getBoundingClientRect().height).toBeLessThan(height);

  rerender(page(4000));
  await waitFor(() => expect(bar.getAttribute('aria-valuenow')).toBe('50'));
});

it('shows where a page is that opens further down', () => {
  render(<div style={{ height: 4000 }} />);
  window.scrollTo(0, document.documentElement.scrollHeight);
  render(<CustomScrollIndicator />);
  expect(screen.getByRole('scrollbar').getAttribute('aria-valuenow')).toBe(
    '100',
  );
});

it.each([
  ['top', -80, '0'],
  ['bottom', 9000, '100'],
])('stays on its track when the page bounces at the %s', (_, y, value) => {
  render(
    <>
      <div style={{ height: 4000 }} />
      <CustomScrollIndicator />
    </>,
  );
  vi.spyOn(window, 'scrollY', 'get').mockReturnValue(y);
  window.dispatchEvent(new Event('scroll'));
  const bar = screen.getByRole('scrollbar');
  expect(bar.getAttribute('aria-valuenow')).toBe(value);
  const thumb = bar.firstElementChild?.getBoundingClientRect();
  expect(thumb?.top).toBeGreaterThanOrEqual(0);
  expect(thumb?.bottom).toBeLessThanOrEqual(innerHeight + 0.5);
});
