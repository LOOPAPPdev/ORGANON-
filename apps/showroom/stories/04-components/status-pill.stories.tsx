import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusPill } from '@organon/ui';
import { STATE } from '../../src/fixtures/demo';

const meta = {
  title: '04 Components/Feedback/StatusPill',
  component: StatusPill,
  parameters: { components: ['StatusPill'] },
  args: { state: 'executando', label: 'Em andamento' },
  argTypes: { state: { control: 'select', options: Object.keys(STATE) } },
} satisfies Meta<typeof StatusPill>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Estados: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]">{Object.entries(STATE).map(([s, l]) => <StatusPill key={s} state={s as keyof typeof STATE} label={l} />)}</div> };
