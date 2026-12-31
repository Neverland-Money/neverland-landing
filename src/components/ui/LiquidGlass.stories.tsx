import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import LiquidGlass from './LiquidGlass';

const meta: Meta<typeof LiquidGlass> = {
  title: 'UI/LiquidGlass',
  component: LiquidGlass,
  parameters: {
    layout: 'centered',
    backgrounds: {
      options: {
        dark: { name: 'dark', value: '#1a1a2e' },
        purple: { name: 'purple', value: '#16213e' },
        gradient: {
          name: 'gradient',
          value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        },
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    className: { control: 'text' },
    overlayColor: { control: 'color' },
    overlayOpacity: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
    children: { control: false },
  },
  args: {
    className: 'p-10',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <LiquidGlass {...args}>
      <div>
        <h3 className='mb-4 text-xl font-semibold text-white'>
          Glass Morphism Card
        </h3>
        <p className='mb-4 text-gray-200'>
          This is a beautiful liquid glass effect component that creates a
          frosted glass appearance with backdrop blur and subtle borders.
        </p>
        <button
          type='button'
          className='rounded-lg bg-white/20 px-4 py-2 text-white transition-colors hover:bg-white/30'
        >
          Learn More
        </button>
      </div>
    </LiquidGlass>
  ),
};

export const CustomColors: Story = {
  render: (args) => (
    <LiquidGlass {...args}>
      <div>
        <h3 className='mb-4 text-xl font-semibold text-white'>
          Custom Purple Glass
        </h3>
        <p className='mb-4 text-gray-200'>
          This variant uses custom purple overlay colors for a different
          aesthetic.
        </p>
        <div className='flex space-x-2'>
          <span className='rounded-full bg-purple-500/30 px-3 py-1 text-sm text-white'>
            Purple
          </span>
          <span className='rounded-full bg-blue-500/30 px-3 py-1 text-sm text-white'>
            Blue
          </span>
        </div>
      </div>
    </LiquidGlass>
  ),
  args: {
    overlayColor: '#8b5cf6',
    overlayOpacity: 0.3,
  },
};
