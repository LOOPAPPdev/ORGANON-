import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { Button, BottomSheet, Text } from '@organon/ui';

const meta = {
  title: '04 Components/Overlay/BottomSheet',
  component: BottomSheet,
  parameters: { components: ['BottomSheet'] },
  args: { open: false, onClose: fn(), title: 'Ações da atividade', description: 'ACT-03', children: <Text>Escolha o que fazer.</Text>, footer: <Button fullWidth>Registrar evidência</Button> },
  argTypes: { children: { control: false }, footer: { control: false } },
  globals: { viewport: { value: 'mobile' } },
} satisfies Meta<typeof BottomSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  render: function Demo(args) {
    const [open, setOpen] = useState(false);
    return <><Button variant="outline" onClick={() => setOpen(true)}>Abrir</Button><BottomSheet {...args} open={open} onClose={() => setOpen(false)} /></>;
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
export const Aberto: Story = { parameters: { docs: { story: { inline: false, height: '760' } } }, args: { open: true } };
