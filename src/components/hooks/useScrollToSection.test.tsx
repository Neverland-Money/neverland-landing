import { fireEvent, render, screen } from '@testing-library/react';
import Link from 'next/link';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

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
