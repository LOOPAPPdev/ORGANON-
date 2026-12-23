import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { Button, Dialog, Input } from '@organon/ui';

const meta = {
  title: '04 Components/Overlay/Dialog',
  component: Dialog,
  parameters: { components: ['Dialog'] },
  args: { open: false, onClose: fn(), title: 'Renomear projeto', closeLabel: 'Fechar', variant: 'center', children: <Input label="Nome" defaultValue="Acme" /> },
  argTypes: { children: { control: false }, variant: { control: 'inline-radio', options: ['center', 'sheet'] } },
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  render: function Demo(args) {
    const [open, setOpen] = useState(false);
    return <><Button variant="outline" onClick={() => setOpen(true)}>Abrir</Button><Dialog {...args} open={open} onClose={() => setOpen(false)} /></>;
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Abrir' });
    await userEvent.click(trigger);
    const body = within(document.body);
    await expect(await body.findByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};
/** Aberto, para conferir contraste e estrutura. */
export const Aberto: Story = { parameters: { docs: { story: { inline: false, height: '480' } } }, args: { open: true } };
