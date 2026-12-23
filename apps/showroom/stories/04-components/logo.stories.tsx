import type { Meta, StoryObj } from '@storybook/react-vite';
import { Logo } from '@organon/ui';

const meta = {
  title: '04 Components/Marca e ícones/Logo',
  component: Logo,
  parameters: { components: ['Logo'] },
  args: { size: 'lg' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] } },
} satisfies Meta<typeof Logo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tamanhos: Story = { render: () => <div className="flex flex-col gap-[var(--space-4)]">{(['sm', 'md', 'lg', 'xl'] as const).map((s) => <Logo key={s} size={s} />)}</div> };
