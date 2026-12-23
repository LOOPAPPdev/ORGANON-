import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bot } from 'lucide-react';
import { IconTile } from '@organon/ui';

const meta = {
  title: '04 Components/Marca e ícones/IconTile',
  component: IconTile,
  parameters: { components: ['IconTile'] },
  args: { icon: Bot, tint: 'soft', size: 40 },
  argTypes: { icon: { control: false }, size: { control: 'inline-radio', options: [40, 56] } },
} satisfies Meta<typeof IconTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tons: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]">{(['soft', 'viz4', 'viz3', 'field', 'action'] as const).map((t) => <IconTile key={t} icon={Bot} tint={t} />)}<IconTile icon={Bot} size={56} /></div> };
