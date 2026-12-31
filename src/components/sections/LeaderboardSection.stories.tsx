import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import LeaderboardSection from './LeaderboardSection';
import { withStats } from './withStats';

const meta: Meta<typeof LeaderboardSection> = {
  title: 'Sections/LeaderboardSection',
  component: LeaderboardSection,
  decorators: [withStats],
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
