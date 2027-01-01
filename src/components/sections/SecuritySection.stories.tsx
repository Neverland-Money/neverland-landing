import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import SecuritySection from './SecuritySection';

const meta: Meta<typeof SecuritySection> = {
  title: 'Sections/SecuritySection',
  component: SecuritySection,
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
