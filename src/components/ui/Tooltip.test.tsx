import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { Tooltip } from './Tooltip';

const isOpen = () => screen.queryByRole('tooltip') !== null;

describe('a labeled tooltip for the pointer and the keyboard', () => {
  let trigger: HTMLElement;

  beforeEach(() => {
    render(
      <Tooltip
        trigger={['hover', 'focus']}
        label='All assets in the protocol'
        content='All assets in the protocol'
      >
        <svg />
      </Tooltip>,
    );
    trigger = screen.getByLabelText('All assets in the protocol');
  });

  it('does not present itself as a button', () => {
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('is open while the keyboard is on it', () => {
    act(() => trigger.focus());
    expect(isOpen()).toBe(true);

    act(() => trigger.blur());
    expect(isOpen()).toBe(false);
  });

  it('stays open when the pointer leaves but the keyboard does not', () => {
    act(() => trigger.focus());
    fireEvent.mouseEnter(trigger);
    fireEvent.mouseLeave(trigger);
    expect(isOpen()).toBe(true);
  });

  it('stays open when the keyboard leaves but the pointer does not', () => {
    fireEvent.mouseEnter(trigger);
    act(() => trigger.focus());
    act(() => trigger.blur());
    expect(isOpen()).toBe(true);
  });

  it('follows its trigger when the page scrolls', async () => {
    document.body.style.minHeight = '300vh';
    act(() => trigger.focus({ preventScroll: true }));
    const top = () => parseFloat(screen.getByRole('tooltip').style.top);
    const before = top();

    window.scrollTo(0, 200);

    await waitFor(() => expect(top()).toBe(before - 200));
  });

  it('closes on Escape without losing focus', () => {
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(isOpen()).toBe(false);
    expect(trigger).toHaveFocus();
  });

  it('closes on Escape when only the pointer is on it', () => {
    fireEvent.mouseEnter(trigger);
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(isOpen()).toBe(false);
  });
});

it('opens and closes on click', () => {
  render(
    <Tooltip trigger={['click']} content='Details'>
      More
    </Tooltip>,
  );
  const trigger = screen.getByRole('button', { name: 'More' });

  fireEvent.click(trigger);
  expect(isOpen()).toBe(true);

  fireEvent.click(trigger);
  expect(isOpen()).toBe(false);
});
