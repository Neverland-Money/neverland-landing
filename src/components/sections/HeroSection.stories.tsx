import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import HeroSection from './HeroSection';
import { withStats } from './withStats';

const meta: Meta<typeof HeroSection> = {
  title: 'Sections/HeroSection',
  component: HeroSection,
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
  globals: { viewport: { value: 'mobile' } },
};

export const TabletView: Story = {
  globals: { viewport: { value: 'tablet' } },
};

export const DesktopView: Story = {
  globals: { viewport: { value: 'desktop' } },
};
