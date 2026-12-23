import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { Button, CommandPalette } from '@organon/ui';

const meta = {
  title: '04 Components/Navegação/CommandPalette',
  component: CommandPalette,
  parameters: { components: ['CommandPalette'] },
  args: { open: false, onOpenChange: fn(), storageKey: 'showroom-command', commands: [{ id: 'p', label: 'Projetos', hint: 'Área', onSelect: fn() }, { id: 'a', label: 'Agentes', hint: 'Área', onSelect: fn() }] },
} satisfies Meta<typeof CommandPalette>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  render: function Busca(args) {
    const [open, setOpen] = useState(false);
    return <><Button variant="outline" onClick={() => setOpen(true)}>Buscar</Button><CommandPalette {...args} open={open} onOpenChange={setOpen} /></>;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Buscar' }));
    const box = await within(document.body).findByRole('combobox');
    await userEvent.type(box, 'proj');
    await waitFor(() => expect(within(document.body).getAllByRole('option')[0]).toHaveTextContent('Projetos'));
  },
};
