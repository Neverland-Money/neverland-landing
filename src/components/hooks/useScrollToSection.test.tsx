import { fireEvent, render, screen } from '@testing-library/react';
import Link from 'next/link';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import SmoothScroll from '@/components/SmoothScroll';

import { useScrollToSection } from './useScrollToSection';

// Next.js reads process.env, but a test browser has no process.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

const scroll = vi.fn();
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
  scroll.mockClear();
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(scroll);
  window.addEventListener('click', onClick);
});

afterEach(() => {
  window.removeEventListener('click', onClick);
  vi.restoreAllMocks();
});

it('scrolls to the section instead of jumping there', () => {
  render(<SectionLink />);
  fireEvent.click(screen.getByText('Go there'));
  expect(isPrevented).toBe(true);
  expect(scroll).toHaveBeenCalledTimes(1);
});

it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'])(
  'leaves a click with %s to the browser',
  (key) => {
    render(<SectionLink />);
    fireEvent.click(screen.getByText('Go there'), { [key]: true });
    expect(isPrevented).toBe(false);
    expect(scroll).not.toHaveBeenCalled();
  },
);

it('puts the section at the top of the window despite its scroll margin', async () => {
  render(
    <SmoothScroll showCustomScrollbar={false}>
      <SectionLink />
      <style>
        {'#there { margin: 100vh 0; height: 200vh; scroll-margin: 80px }'}
      </style>
    </SmoothScroll>,
  );
  fireEvent.click(screen.getByText('Go there'));

  const section = document.getElementById('there');
  await vi.waitFor(
    () => expect(section?.getBoundingClientRect().top).toBeCloseTo(0, 0),
    { timeout: 3000 },
  );
});
