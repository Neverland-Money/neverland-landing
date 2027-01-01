import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import FeaturesSection from './FeaturesSection';
import { withStats } from './withStats';

const meta: Meta<typeof FeaturesSection> = {
  title: 'Sections/FeaturesSection',
  component: FeaturesSection,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withStats],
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
