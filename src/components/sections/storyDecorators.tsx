import type { Decorator } from '@storybook/nextjs-vite';

export const containerDecorator: Decorator = (Story) => (
  <div className='mx-auto max-w-7xl px-4'>
    <Story />
  </div>
);
