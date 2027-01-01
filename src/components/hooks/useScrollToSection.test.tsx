import { fireEvent, render, screen } from '@testing-library/react';
import Link from 'next/link';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { useScrollToSection } from './useScrollToSection';

// Next.js reads process.env, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

let isPrevented = false;

/** Runs after React, and keeps the test page from following the link. */
const onClick = (event: MouseEvent) => {
  isPrevented = event.defaultPrevented;
  event.preventDefault();
};

function SectionLink() {
  const scrollToSection = useScrollToSection();
  return (
    <>
      <Link href='#there' onClick={(event) => scrollToSection(event, 'there')}>
        Go there
      </Link>
      <div id='there' />
    </>
  );
}

beforeEach(() => {
  window.addEventListener('click', onClick);
});

afterEach(() => {
  window.removeEventListener('click', onClick);
  vi.restoreAllMocks();
  window.scrollTo(0, 0);
});

it.each([
  ['scrolls to the section instead of jumping there', false, 'smooth'],
  ['jumps there for visitors who ask for less motion', true, 'instant'],
])('%s', (_, matches, behavior) => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches } as MediaQueryList);
  const scroll = vi.spyOn(window, 'scrollTo').mockReturnValue();
  render(<SectionLink />);
  fireEvent.click(screen.getByText('Go there'));
  expect(isPrevented).toBe(true);
  expect(scroll).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ behavior }),
  );
});

it('moves the focus to the section, so that Tab goes on from there', () => {
  render(<SectionLink />);
  fireEvent.click(screen.getByText('Go there'));
  expect(document.activeElement).toBe(document.getElementById('there'));
});

it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'])(
  'leaves a click with %s to the browser',
  (key) => {
    const scroll = vi.spyOn(window, 'scrollTo').mockReturnValue();
    render(<SectionLink />);
    fireEvent.click(screen.getByText('Go there'), { [key]: true });
    expect(isPrevented).toBe(false);
    expect(scroll).not.toHaveBeenCalled();
  },
);

it('keeps the scroll margin of the section, which the header needs', async () => {
  render(
    <>
      <SectionLink />
      <style>
        {'#there { margin: 100vh 0; height: 200vh; scroll-margin: 80px }'}
      </style>
    </>,
  );
  fireEvent.click(screen.getByText('Go there'));

  const section = document.getElementById('there');
  await vi.waitFor(
    () => expect(section?.getBoundingClientRect().top).toBeCloseTo(80, 0),
    { timeout: 3000 },
  );
});
