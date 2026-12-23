import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { BulkActionBar, Button, EmptyState, FilterBar, Input, StatusPill, Table } from '@organon/ui';
import { ROWS, STATE, type Row } from '../../src/fixtures/demo';
import { ListTemplate } from '../../src/templates';

function Demo({ rows, loading }: { rows: readonly Row[]; loading?: boolean }) {
  const [q, setQ] = useState('');
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const found = rows.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <ListTemplate
      title="Atividades" subtitle="Acme" actions={<Button>Criar atividade</Button>}
      filters={<div className="flex flex-col gap-[var(--space-4)]"><Input label="Buscar atividade" value={q} onChange={(e) => setQ(e.target.value)} /><FilterBar filters={q ? [{ id: 'q', label: `Busca: ${q}` }] : []} onRemove={() => setQ('')} onClear={() => setQ('')} count={found.length} noun={['atividade', 'atividades']} /></div>}
      table={<Table<Row> caption="Atividades" loading={loading} rows={found} rowKey={(r) => r.id} selection={{ keys, onChange: setKeys, rowLabel: (r) => r.name }} empty={<EmptyState title="Nenhuma atividade" description="Mude a busca ou crie uma atividade." />} columns={[{ id: 'name', header: 'Atividade', sortValue: (r) => r.name, rowHeader: true }, { id: 'area', header: 'Área', sortValue: (r) => r.area }, { id: 'state', header: 'Estado', cell: (r) => <StatusPill state={r.state} label={STATE[r.state]} /> }]} />}
      bulk={<BulkActionBar count={keys.size} onClear={() => setKeys(new Set())}><Button size="sm" variant="secondary">Mudar status</Button></BulkActionBar>}
    />
  );
}
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Listagem',
  parameters: { layout: 'fullscreen', template: 'list', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = { render: () => <Demo rows={ROWS} /> };
export const Carregando: Story = { render: () => <Demo rows={ROWS} loading /> };
export const Vazia: Story = { render: () => <Demo rows={[]} /> };
