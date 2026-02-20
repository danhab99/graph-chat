import type { Meta, StoryObj } from '@storybook/react';
import { CustomNode } from './CustomNode';

// More on how to set up stories at:
// https://storybook.js.org/docs/writing-stories#default-export
const meta: Meta<typeof CustomNode> = {
  title: 'CustomNode/CustomNode',
  component: CustomNode,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {},
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Test: Story = {
  args: {
    // Add story args here
  }
};
