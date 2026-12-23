import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { Button, ConfirmDialog } from '@organon/ui';

const meta = {
  title: '04 Components/Overlay/ConfirmDialog',
  component: ConfirmDialog,
  parameters: { components: ['ConfirmDialog'] },
  args: { open: false, onClose: fn(), onConfirm: fn(), title: 'Excluir projeto?', description: 'As 14 atividades saem junto. Não dá para desfazer.', confirmLabel: 'Excluir projeto', typeToConfirm: 'Acme' },
} satisfies Meta<typeof ConfirmDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  render: function Demo(args) {
    const [open, setOpen] = useState(false);
    return <><Button variant="outline" onClick={() => setOpen(true)}>Abrir</Button><ConfirmDialog {...args} open={open} onClose={() => setOpen(false)} /></>;
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Abrir' });
    await userEvent.click(trigger);
    const body = within(document.body);
    const go = await body.findByRole('button', { name: 'Excluir projeto' });
    await expect(go).toBeDisabled();
    await userEvent.type(body.getByRole('textbox'), 'Acme');
    await waitFor(() => expect(go).toBeEnabled());
  },
};
/** Aberto, para conferir contraste e estrutura. */
export const Aberto: Story = { parameters: { docs: { story: { inline: false, height: '480' } } }, args: { open: true } };
