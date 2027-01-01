import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { FloatingEnterAppButton } from './FloatingEnterAppButton';

// Next.js reads process.env, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

const nextFrames = async () => {
  for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
};

afterEach(() => window.scrollTo(0, 0));

it.each([
  ['fills the window', 1],
  ['is taller than the window', 2],
])('hides over a hero that %s', async (_name, windows) => {
  const height = window.innerHeight * windows;
  render(
    <>
      <div id='hero' style={{ height }} />
      <div style={{ height: 4 * height }} />
      <FloatingEnterAppButton />
    </>,
  );
  const isHidden = () =>
    screen
      .getByLabelText('Enter Neverland App')
      .className.includes('invisible');
  expect(isHidden()).toBe(true);

  // The hero still reaches into the corner that the button takes
  window.scrollTo(0, height - window.innerHeight * 0.8);
  await nextFrames();
  expect(isHidden()).toBe(true);

  window.scrollTo(0, height - window.innerHeight * 0.6);
  await vi.waitFor(() => expect(isHidden()).toBe(false));

  window.scrollTo(0, 0);
  await vi.waitFor(() => expect(isHidden()).toBe(true));
});
