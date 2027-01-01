import { render } from '@testing-library/react';
import { expect, it } from 'vitest';

import { BlurredLoadingText } from './BlurredLoadingText';

/** The text that a screen reader gets. */
const spoken = (container: HTMLElement) => {
  const copy = container.cloneNode(true) as HTMLElement;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) {
    hidden.remove();
  }
  return copy.textContent;
};

it('never gives screen readers its placeholder as a figure', () => {
  const { container } = render(<BlurredLoadingText text='$0,000,000' />);
  expect(container.textContent).toContain('$0,000,000');
  expect(spoken(container)).toBe('Not available yet');
});

it('gives everyone the figure that has loaded', () => {
  const { container } = render(
    <BlurredLoadingText text='$1,234,567' isLoading={false} />,
  );
  expect(spoken(container)).toBe('$1,234,567');
});
