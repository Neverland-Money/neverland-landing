import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import AccordionItem from './AccordionItem';

const meta: Meta<typeof AccordionItem> = {
  title: 'UI/AccordionItem',
  component: AccordionItem,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div className='w-full max-w-147'>
        <Story />
      </div>
    ),
  ],
  tags: ['autodocs'],
  argTypes: {
    onToggle: { action: 'toggled' },
  },
  args: {
    item: {
      question: 'What is a self-repaying loan?',
      answer:
        'Instead of claiming your revenue share, you send it to your own loan. Your debt goes down automatically.',
    },
    isOpen: false,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = {
  args: { isOpen: true },
};

export const LongQuestion: Story = {
  args: {
    item: {
      question:
        'Which assets can I supply, which can I borrow, and which only work as collateral?',
      answer: 'Every market lists them.',
    },
    isOpen: true,
  },
  globals: { viewport: { value: 'iphone12' } },
};
