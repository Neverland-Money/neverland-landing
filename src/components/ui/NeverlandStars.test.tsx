import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import '@/app/globals.css';

import { NeverlandStars } from './NeverlandStars';

function show() {
  const { container } = render(
    <div style={{ position: 'fixed', inset: '100px auto auto 100px' }}>
      <NeverlandStars />
    </div>,
  );
  const stars = [...container.querySelectorAll('[data-star]')];
  const shine = () =>
    stars.map((star) =>
      Number(
        getComputedStyle(star.querySelector('[data-shine]') as Element).opacity,
      ),
    );
  return { stars, shine, sky: stars[0].parentElement as Element };
}

it('lights the first star, then the second, and lets both fade', async () => {
  const { shine, sky } = show();
  expect(shine()).toEqual([0, 0]);

  await userEvent.hover(sky);
  await vi.waitFor(() => expect(shine()[0]).toBeGreaterThan(0.05));
  expect(shine()[0]).toBeGreaterThan(shine()[1]);
  await vi.waitFor(() => expect(shine()).toEqual([1, 1]), { timeout: 4000 });

  await userEvent.unhover(sky);
  await vi.waitFor(() => expect(shine()).toEqual([0, 0]), { timeout: 5000 });
});

it('places them like in the logo', () => {
  const [first, second] = show().stars.map((s) => s.getBoundingClientRect());
  const right = second.left + second.width / 2 - first.left - first.width / 2;
  const up = first.top + first.height / 2 - second.top - second.height / 2;
  expect(first.width / second.width).toBeCloseTo(97 / 146, 1);
  expect(right / second.width).toBeCloseTo(78 / 146, 1);
  expect(up / second.width).toBeCloseTo(78 / 146, 1);
});
