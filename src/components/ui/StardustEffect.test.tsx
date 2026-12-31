import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { StardustEffect } from './StardustEffect';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});

afterEach(() => {
  vi.useRealTimers();
});

it('plays a second burst in full', () => {
  const { container } = render(<StardustEffect />);
  const particles = () => container.firstElementChild?.childElementCount;
  const burst = () =>
    act(() => {
      document.dispatchEvent(new CustomEvent('triggerStardust'));
    });
  const wait = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });

  burst();
  wait(2500);
  burst();
  wait(2900);
  expect(particles()).toBeGreaterThan(0);

  wait(100);
  expect(particles()).toBe(0);
});
