import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { useState } from 'react';
import { ReorderList } from '@organon/ui';

const meta = {
  title: '04 Components/Dados/ReorderList',
  component: ReorderList,
  parameters: { components: ['ReorderList'] },
  args: { label: 'Ordem das áreas', items: ['Produto', 'Dados', 'Design'].map((label) => ({ id: label, label })), onChange: fn() },
} satisfies Meta<typeof ReorderList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  render: function Ordem(args) {
    const [items, setItems] = useState(args.items);
    return <ReorderList {...args} items={items} onChange={setItems} />;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Mover Dados para cima' }));
    await expect(canvas.getAllByRole('listitem')[0]).toHaveTextContent('Dados');
    await expect(canvas.getByText('Dados: posição 1 de 3')).toBeInTheDocument();
  },
};
