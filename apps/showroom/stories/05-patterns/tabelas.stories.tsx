import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { useState } from 'react';
import { BulkActionBar, Button, StatusPill, Table } from '@organon/ui';
import { ROWS, STATE, type Row } from '../../src/fixtures/demo';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Tabelas',
  parameters: { pattern: 'tabelas', components: ['Table', 'BulkActionBar', 'StatusPill'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const SelecaoEmLote: Story = {
  name: 'Seleção em lote',
  render: function Demo() {
    const [keys, setKeys] = useState<Set<string>>(new Set());
    return (
      <div className="flex flex-col gap-[var(--space-4)]">
        <Table<Row> caption="Atividades" rows={ROWS} rowKey={(r) => r.id} pageSize={4} selection={{ keys, onChange: setKeys, rowLabel: (r) => r.name }} columns={[{ id: 'name', header: 'Atividade', rowHeader: true, sortValue: (r) => r.name }, { id: 'state', header: 'Estado', cell: (r) => <StatusPill state={r.state} label={STATE[r.state]} /> }]} />
        <BulkActionBar count={keys.size} onClear={() => setKeys(new Set())}><Button size="sm" variant="secondary">Mudar status</Button></BulkActionBar>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: /Kick-off/ }));
    await expect(canvas.getByText('1 item selecionado')).toBeVisible();
  },
};
