import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SaveStatus } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/SaveStatus',
  component: SaveStatus,
  parameters: { components: ['SaveStatus'] },
  args: { state: 'saved' },
  argTypes: { state: { control: 'inline-radio', options: ['idle', 'dirty', 'saving', 'saved', 'error'] } },
} satisfies Meta<typeof SaveStatus>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Estados: Story = { render: () => <div className="flex flex-col gap-[var(--space-4)]"><SaveStatus state="dirty" /><SaveStatus state="saving" /><SaveStatus state="saved" /><SaveStatus state="error" onRetry={fn()} /></div> };
