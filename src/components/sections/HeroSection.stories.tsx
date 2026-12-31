import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type React from 'react';

import HeroSection from './HeroSection';
import { withStats } from './withStats';

// Ensure fonts are loaded properly for Storybook
const withFonts = (Story: React.ComponentType) => {
  return (
    <>
      <link
        rel='stylesheet'
        href='https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Merriweather:ital,wght@0,300;0,400;0,700;0,900;1,300;1,400;1,700;1,900&display=swap'
      />
      <div className='font-cinzel'>
        <Story />
      </div>
    </>
  );
};

const meta: Meta<typeof HeroSection> = {
  title: 'Sections/HeroSection',
  component: HeroSection,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withFonts, withStats],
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
