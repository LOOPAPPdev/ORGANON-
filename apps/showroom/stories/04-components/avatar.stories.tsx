import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, AvatarStack } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/Avatar',
  component: Avatar,
  parameters: { components: ['Avatar', 'AvatarStack'] },
  args: { initials: 'AS', size: 40, tint: 'soft' },
  argTypes: { size: { control: 'select', options: [24, 28, 32, 40, 56, 72] }, tint: { control: 'select', options: ['soft', 'viz4', 'viz3', 'field', 'action'] } },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tamanhos: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]">{([24, 28, 32, 40, 56, 72] as const).map((s) => <Avatar key={s} initials="AS" size={s} />)}</div> };
export const Tons: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]">{(['soft', 'viz4', 'viz3', 'field', 'action'] as const).map((t) => <Avatar key={t} initials="AS" tint={t} />)}</div> };
export const Grupo: Story = { name: 'AvatarStack', render: () => <p className="flex items-center gap-[var(--space-3)] text-body"><AvatarStack items={['AS', 'BL', 'CM', 'DN', 'EO', 'FP', 'GR']} />7 pessoas</p> };
