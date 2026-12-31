import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import FAQSection from './FAQSection';

const meta: Meta<typeof FAQSection> = {
  title: 'Sections/FAQSection',
  component: FAQSection,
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
