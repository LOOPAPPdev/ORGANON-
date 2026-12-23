import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, Reveal } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/Reveal',
  component: Reveal,
  parameters: { components: ['Reveal'] },
  args: { children: <Card pad="density">Aparece ao entrar na tela.</Card> },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Reveal>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
