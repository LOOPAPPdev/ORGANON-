import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, Container } from '@organon/ui';

const meta = {
  title: '04 Components/Layout/Container',
  component: Container,
  parameters: { components: ['Container'], layout: 'fullscreen' },
  args: { size: 'default', children: <Card pad="density">Conteúdo centralizado</Card> },
  argTypes: { size: { control: 'select', options: ['default', 'narrow', 'wide', 'site', 'media'] }, children: { control: false } },
} satisfies Meta<typeof Container>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Estreito: Story = { args: { size: 'narrow' } };
