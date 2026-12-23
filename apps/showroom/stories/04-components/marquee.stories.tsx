import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chip, Marquee } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/Marquee',
  component: Marquee,
  parameters: { components: ['Marquee'] },
  args: { label: 'Temas atendidos', items: ['Mobilidade', 'Saúde', 'Educação', 'Habitação', 'Energia', 'Cultura'].map((t) => <Chip key={t}>{t}</Chip>) },
  argTypes: { items: { control: false }, direction: { control: 'inline-radio', options: ['left', 'right'] } },
} satisfies Meta<typeof Marquee>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
