import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { useState } from 'react';
import { Button, Field, Input, SaveStatus, Select, Textarea } from '@organon/ui';
import { AREAS } from '../../src/fixtures/demo';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Formulários',
  parameters: { pattern: 'formularios', components: ['Input', 'Field', 'Select', 'Textarea', 'Switch', 'SaveStatus', 'Button'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const CriarAtividade: Story = {
  name: 'Criar atividade',
  render: function Demo() {
    const [saved, setSaved] = useState(false);
    return (
      <form noValidate className="flex max-w-xl flex-col gap-[var(--space-5)]" onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
        <Input label="Nome" hint="Comece com um verbo." validate={(v) => (v.length < 5 ? 'Use ao menos 5 letras.' : undefined)} />
        <Field label="Área"><Select defaultValue="" placeholder="Escolha a área" options={AREAS.map((a) => ({ value: a, label: a }))} /></Field>
        <Field label="Objetivo" hint="Até 3 frases."><Textarea /></Field>
        <div className="flex items-center gap-[var(--space-4)]"><Button type="submit">Criar atividade</Button><SaveStatus state={saved ? 'saved' : 'idle'} /></div>
      </form>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText('Nome'), 'Map');
    await userEvent.tab();
    await expect(await canvas.findByText('Use ao menos 5 letras.')).toBeVisible();
    await userEvent.type(canvas.getByLabelText('Nome'), 'ear dados');
    await userEvent.click(canvas.getByRole('button', { name: 'Criar atividade' }));
    await expect(canvas.getByText('Salvo')).toBeVisible();
  },
};
