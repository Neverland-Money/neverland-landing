import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import InfoGridSection from './InfoGridSection';

const meta: Meta<typeof InfoGridSection> = {
  title: 'Sections/InfoGridSection',
  component: InfoGridSection,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const MobileView: Story = {
  globals: { viewport: { value: 'iphone12' } },
};

export const TabletView: Story = {
  globals: { viewport: { value: 'tablet' } },
};
