import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/Skeleton',
  component: Skeleton,
  parameters: { components: ['Skeleton'] },
  args: { shape: 'line' },
  argTypes: { shape: { control: 'inline-radio', options: ['line', 'block', 'circle'] } },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { render: (args) => <div className="w-64"><Skeleton {...args} /></div> };
export const Formas: Story = { render: () => <div aria-busy="true" className="flex w-64 flex-col gap-[var(--space-3)]"><Skeleton shape="circle" className="size-10" /><Skeleton /><Skeleton className="w-1/2" /><Skeleton shape="block" className="h-24" /></div> };
