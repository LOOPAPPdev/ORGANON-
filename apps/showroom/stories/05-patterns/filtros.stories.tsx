import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent,  } from 'storybook/test';
import { useState } from 'react';
import { Field, FilterBar, Select, Table } from '@organon/ui';
import { AREAS, ROWS, type Row } from '../../src/fixtures/demo';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Filtros',
  parameters: { pattern: 'filtros', components: ['FilterBar', 'Select', 'Field', 'Table'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  name: 'Filtro, chip e contagem',
  render: function Demo() {
    const [area, setArea] = useState('');
    const rows = ROWS.filter((r) => !area || r.area === area);
    return (
      <div className="flex flex-col gap-[var(--space-4)]">
        <Field label="Área"><Select value={area} onChange={(e) => setArea(e.target.value)} options={[{ value: '', label: 'Todas' }, ...AREAS.map((a) => ({ value: a, label: a }))]} /></Field>
        <FilterBar filters={area ? [{ id: 'area', label: `Área: ${area}` }] : []} onRemove={() => setArea('')} onClear={() => setArea('')} count={rows.length} noun={['atividade', 'atividades']} />
        <Table<Row> caption="Atividades filtradas" rows={rows} rowKey={(r) => r.id} columns={[{ id: 'name', header: 'Atividade', rowHeader: true, sortValue: (r) => r.name }, { id: 'area', header: 'Área', sortValue: (r) => r.area }]} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.selectOptions(canvas.getByLabelText('Área'), 'Dados');
    await expect(canvas.getByText(/2 atividades/)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /Remover filtro/ }));
    await expect(canvas.getByText(/6 atividades/)).toBeVisible();
  },
};
