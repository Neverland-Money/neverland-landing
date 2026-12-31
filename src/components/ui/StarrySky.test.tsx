import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import StarrySky from './StarrySky';

const { innerWidth, innerHeight } = window;
afterEach(() => page.viewport(innerWidth, innerHeight));

/** A sky with something on it that keeps its place from the right edge */
function Sky() {
  const special = useRef<HTMLDivElement>(null);
  return (
    <div style={{ position: 'relative', height: 900 }}>
      <StarrySky starCount={600} shootingStarCount={0} keepClear={special} />
      <div
        ref={special}
        data-testid='special'
        style={{ position: 'absolute', top: 200, right: '30%' }}
      >
        special
      </div>
    </div>
  );
}

const middle = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

function nearestStar() {
  const special = middle(screen.getByTestId('special'));
  const distances = [...document.querySelectorAll('circle')].map((star) => {
    const { x, y } = middle(star);
    return Math.hypot(x - special.x, y - special.y);
  });
  // Without any stars, none would be near either
  expect(distances.length).toBeGreaterThan(500);
  return Math.min(...distances);
}

it('keeps the stars away from an element, also in a resized window', async () => {
  await page.viewport(1000, 900);
  render(<Sky />);
  expect(nearestStar()).toBeGreaterThan(80);

  await page.viewport(600, 900);
  await vi.waitFor(() => expect(nearestStar()).toBeGreaterThan(80));
});
