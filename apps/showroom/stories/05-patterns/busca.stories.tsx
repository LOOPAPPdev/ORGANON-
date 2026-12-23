import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { Button, CommandPalette, EmptyState, Input, Table } from '@organon/ui';
import { ROWS, type Row } from '../../src/fixtures/demo';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Busca',
  parameters: { pattern: 'busca', components: ['Input', 'Table', 'EmptyState', 'CommandPalette'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Lista({ inicial = '' }: { inicial?: string }) {
  const [q, setQ] = useState(inicial);
  const rows = ROWS.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="flex flex-col gap-[var(--space-4)]">
      <Input label="Buscar atividade" leadingIcon={<Search aria-hidden className="size-4" />} value={q} onChange={(e) => setQ(e.target.value)} />
      <Table<Row> caption="Resultado da busca" rows={rows} rowKey={(r) => r.id} columns={[{ id: 'name', header: 'Atividade', rowHeader: true, sortValue: (r) => r.name }, { id: 'area', header: 'Área', sortValue: (r) => r.area }]} empty={<EmptyState title={`Nada encontrado para "${q}"`} action={<Button variant="outline" onClick={() => setQ('')}>Limpar busca</Button>} />} />
    </div>
  );
}
export const NaLista: Story = { name: 'Dentro da lista', render: () => <Lista /> };
export const SemResultado: Story = {
  name: 'Sem resultado',
  render: () => <Lista inicial="contrato" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Limpar busca' }));
    await expect(canvas.getByText('Kick-off e escopo')).toBeVisible();
    await userEvent.type(canvas.getByLabelText('Buscar atividade'), 'contrato');
    await expect(canvas.getByRole('button', { name: 'Limpar busca' })).toBeVisible();
  },
};
export const Global: Story = {
  name: 'No app inteiro',
  render: function Demo() {
    const [open, setOpen] = useState(false);
    return <><Button variant="outline" onClick={() => setOpen(true)}>Buscar no app</Button><CommandPalette open={open} onOpenChange={setOpen} storageKey="showroom-busca" commands={[{ id: 'p', label: 'Projetos', hint: 'Área', onSelect: () => undefined }]} /></>;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Buscar no app' }));
    await waitFor(() => expect(within(document.body).getByRole('combobox')).toHaveFocus());
  },
};
