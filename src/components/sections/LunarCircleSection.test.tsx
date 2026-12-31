import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import '@/app/globals.css';

import { UserbaseContext } from '@/lib/UserbaseContext';

import LunarCircleSection from './LunarCircleSection';

// next/image reads its settings from process, which a test browser lacks.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

const opacityOf = (ring: HTMLElement) => Number(getComputedStyle(ring).opacity);

it('fades the rings in at their full size', async () => {
  const { container } = render(
    <UserbaseContext
      value={{
        data: null,
        revenue: null,
        tideEnds: null,
        loading: true,
        error: null,
      }}
    >
      <LunarCircleSection />
    </UserbaseContext>,
  );
  const rings = [
    ...container.querySelectorAll<HTMLElement>('[class*="#5415a2"]'),
  ].filter((ring) => ring.checkVisibility());
  expect(rings).toHaveLength(6);

  // Every frame until the last ring is in, but no ring that is too faint to see
  let change = 0;
  const end = performance.now() + 10_000;
  do {
    if (performance.now() > end) throw new Error('The rings never came in');
    await new Promise(requestAnimationFrame);
    for (const ring of rings.filter((ring) => opacityOf(ring) > 0.01)) {
      const { width } = ring.getBoundingClientRect();
      change = Math.max(change, Math.abs(width / ring.offsetWidth - 1));
    }
  } while (rings.some((ring) => opacityOf(ring) < 0.69));
  expect(change).toBeCloseTo(0, 2);
});
