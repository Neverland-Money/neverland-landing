import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Tooltip } from './Tooltip';

// Stand-in trigger: the stories only need something to hover, focus or click.
const variants = {
  default: 'bg-primary shadow-xs hover:bg-primary/90',
  outline: 'border bg-background shadow-xs',
  secondary: 'shadow-xs',
  ghost: '',
};
const sizes = { sm: 'h-8 px-3', md: 'h-9 px-4 py-2', lg: 'h-10 px-6' };

const Trigger = ({
  variant = 'default',
  size = 'md',
  children,
}: {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  children: React.ReactNode;
}) => (
  <button
    type='button'
    className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md text-base font-medium whitespace-nowrap ${variants[variant]} ${sizes[size]}`}
  >
    {children}
  </button>
);

const meta: Meta<typeof Tooltip> = {
  title: 'UI/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    title: {
      control: 'text',
      description: 'Title text for the tooltip',
    },
    description: {
      control: 'text',
      description: 'Description text for the tooltip',
    },
    position: {
      control: 'select',
      options: [
        'top',
        'bottom',
        'left',
        'right',
        'top-left',
        'top-right',
        'bottom-left',
        'bottom-right',
      ],
      description:
        'Preferred tooltip position (will adjust based on available space)',
    },
    trigger: {
      control: 'multi-select',
      options: ['hover', 'click', 'focus'],
      description: 'Events that trigger the tooltip',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
      description: 'Size of the tooltip',
    },
    delay: {
      control: { type: 'range', min: 0, max: 1000, step: 50 },
      description: 'Delay before showing tooltip in milliseconds',
    },
    hideDelay: {
      control: { type: 'range', min: 0, max: 1000, step: 50 },
      description: 'Delay before hiding tooltip in milliseconds',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the tooltip is disabled',
    },
    showArrow: {
      control: 'boolean',
      description: 'Whether to show directional arrow',
    },
    offset: {
      control: { type: 'range', min: 0, max: 24, step: 2 },
      description: 'Distance between tooltip and trigger element',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Tooltip Title',
    description: 'This is a description of the tooltip functionality',
    children: <Trigger>Hover Me</Trigger>,
  },
};

export const SimpleText: Story = {
  args: {
    description: 'Simple tooltip with only description text',
    children: (
      <span className='cursor-help border-b border-dashed border-white text-white'>
        Hover for info
      </span>
    ),
  },
};

export const OnlyTitle: Story = {
  args: {
    title: 'Important Information',
    children: (
      <Trigger variant='outline' size='sm'>
        Help
      </Trigger>
    ),
  },
};

export const ClickToShow: Story = {
  args: {
    title: 'Click Tooltip',
    description: 'This tooltip appears when you click the trigger',
    trigger: ['click'],
    children: <Trigger variant='secondary'>Click Me</Trigger>,
  },
};

export const CustomSizes: Story = {
  render: () => (
    <div className='grid grid-cols-2 gap-4'>
      <Tooltip title='Small' size='sm'>
        <Trigger size='sm'>Small</Trigger>
      </Tooltip>
      <Tooltip title='Medium' size='md'>
        <Trigger>Medium</Trigger>
      </Tooltip>
      <Tooltip title='Large' size='lg'>
        <Trigger size='lg'>Large</Trigger>
      </Tooltip>
      <Tooltip title='Extra Large' size='xl'>
        <Trigger size='lg'>XL</Trigger>
      </Tooltip>
    </div>
  ),
};

export const DelayedTooltip: Story = {
  args: {
    title: 'Delayed Tooltip',
    description: 'This tooltip appears after a delay',
    delay: 500,
    hideDelay: 200,
    children: <Trigger variant='ghost'>Wait for it...</Trigger>,
  },
};

export const CustomContent: Story = {
  args: {
    content: (
      <div className='text-center'>
        <h3 className='mb-2 text-xl font-bold'>Custom Content</h3>
        <p className='mb-2'>This tooltip contains custom JSX content</p>
        <div className='mt-2 rounded-md bg-purple-900/50 p-2 backdrop-blur-sm'>
          <code>{'<Tooltip content={<JSX>} />'}</code>
        </div>
      </div>
    ),
    size: 'lg',
    children: <Trigger variant='outline'>Advanced Tooltip</Trigger>,
  },
};

export const Positions: Story = {
  render: () => (
    <div className='grid grid-cols-2 gap-8 p-16'>
      <Tooltip title='Top Position' position='top'>
        <Trigger>Top</Trigger>
      </Tooltip>
      <Tooltip title='Right Position' position='right'>
        <Trigger>Right</Trigger>
      </Tooltip>
      <Tooltip title='Bottom Position' position='bottom'>
        <Trigger>Bottom</Trigger>
      </Tooltip>
      <Tooltip title='Left Position' position='left'>
        <Trigger>Left</Trigger>
      </Tooltip>
    </div>
  ),
};
