import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chip } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/Chip',
  component: Chip,
  parameters: { components: ['Chip'] },
  args: { children: 'Engenharia', tone: 'neutral' },
  argTypes: { tone: { control: 'inline-radio', options: ['neutral', 'action', 'field'] } },
} satisfies Meta<typeof Chip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tons: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]"><Chip>Neutro</Chip><Chip tone="action">Ação</Chip><Chip tone="field">Campo</Chip></div> };
