import type { Meta, StoryObj } from '@storybook/react-vite';
import { ILLUSTRATIONS, Illustration, type IllustrationSlug } from '@organon/ui/icons';

const meta = {
  title: '04 Components/Marca e ícones/Illustration',
  component: Illustration,
  parameters: { components: ['Illustration'] },
  args: { name: 'internet', size: 'md' },
  argTypes: { name: { control: 'select', options: Object.keys(ILLUSTRATIONS) as IllustrationSlug[] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof Illustration>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tamanhos: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]"><Illustration name="internet" size="sm" /><Illustration name="internet" /><Illustration name="internet" size="lg" /></div> };
