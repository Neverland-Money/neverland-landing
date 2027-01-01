import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import ProfilesSection from './ProfilesSection';

const meta: Meta<typeof ProfilesSection> = {
  title: 'Sections/ProfilesSection',
  component: ProfilesSection,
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
