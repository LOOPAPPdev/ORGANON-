import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { Button, ConfirmDialog } from '@organon/ui';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Modais',
  parameters: { pattern: 'modais', components: ['ConfirmDialog', 'Dialog', 'BottomSheet'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** A exclusão só acontece quando uma pessoa digita o nome do projeto. */
export const ExclusaoConfirmada: Story = {
  name: 'Exclusão confirmada por pessoa',
  render: function Demo() {
    const [open, setOpen] = useState(false);
    return <><Button variant="outline" onClick={() => setOpen(true)}>Excluir projeto…</Button><ConfirmDialog open={open} onClose={() => setOpen(false)} onConfirm={() => setOpen(false)} title="Excluir projeto?" description="As 14 atividades saem junto. Não dá para desfazer." confirmLabel="Excluir projeto" typeToConfirm="Acme" /></>;
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Excluir projeto…' });
    await userEvent.click(trigger);
    const body = within(document.body);
    await expect(await body.findByRole('button', { name: 'Excluir projeto' })).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
