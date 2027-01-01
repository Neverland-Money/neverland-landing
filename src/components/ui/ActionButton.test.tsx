import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import { trackEvent } from '@/utils/analytics';

import ActionButton from './ActionButton';

// next/image reads its settings from process, which a test browser lacks.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));
vi.mock('@/utils/analytics', () => ({
  trackEvent: vi.fn(),
  EventNames: { BUTTON_CLICK: 'button_click' },
}));

const stayHere = (event: Event) => event.preventDefault();

beforeEach(() => {
  vi.mocked(trackEvent).mockClear();
  window.addEventListener('click', stayHere);
});

afterEach(() => window.removeEventListener('click', stayHere));

it.each([
  ['link', 'https://example.com/'],
  ['button', undefined],
])(
  'counts each use of a %s once, by pointer or keyboard',
  async (role, href) => {
    const onClick = vi.fn();
    render(<ActionButton text='Go' href={href} onClick={onClick} />);

    fireEvent.click(screen.getByText('Go'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(trackEvent).toHaveBeenCalledTimes(1);

    // The browser sends this click to the control, not to what is in it
    screen.getByRole(role, { name: 'Go' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(trackEvent).toHaveBeenCalledTimes(2);
  },
);
