import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/Heading',
  component: Heading,
  parameters: { components: ['Heading'] },
  args: { children: 'Atividades do projeto', level: 2, size: 'page' },
  argTypes: { level: { control: 'inline-radio', options: [1, 2, 3, 4] }, size: { control: 'select', options: ['display', 'h1', 'h2', 'page', 'h3', 'h4'] } },
} satisfies Meta<typeof Heading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tamanhos: Story = { render: () => <div className="flex flex-col gap-[var(--space-4)]">{(['display', 'h1', 'h2', 'page', 'h3', 'h4'] as const).map((s) => <Heading key={s} level={2} size={s}>{`Título ${s}`}</Heading>)}</div> };
