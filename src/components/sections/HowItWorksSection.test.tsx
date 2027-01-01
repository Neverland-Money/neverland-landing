import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import '@/app/globals.css';

import HowItWorksSection from './HowItWorksSection';

// next/image reads its settings from process, which a test browser lacks.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

const { innerWidth, innerHeight } = window;
afterEach(() => page.viewport(innerWidth, innerHeight));

it.each([
  [1259, 'list'],
  [1260, 'diagram'],
])('at %d pixels shows the steps once, in the %s', async (width, layout) => {
  await page.viewport(width, 800);
  const { container } = render(<HowItWorksSection />);
  const isShown = (selector: string) =>
    container.querySelector(selector)?.checkVisibility();
  expect(isShown('ol')).toBe(layout === 'list');
  expect(isShown('[aria-label^="Step 1"]')).toBe(layout === 'diagram');
});
