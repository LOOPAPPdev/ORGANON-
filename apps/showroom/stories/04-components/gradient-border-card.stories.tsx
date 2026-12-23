import type { Meta, StoryObj } from '@storybook/react-vite';
import { GradientBorderCard } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/GradientBorderCard',
  component: GradientBorderCard,
  parameters: { components: ['GradientBorderCard'] },
  args: { children: 'Destaque único da página.', className: 'p-[var(--space-6)]' },
} satisfies Meta<typeof GradientBorderCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
