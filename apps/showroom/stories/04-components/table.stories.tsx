import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { useState } from 'react';
import { EmptyState, StatusPill, Table, type TableColumn } from '@organon/ui';
import { ROWS, STATE, type Row } from '../../src/fixtures/demo';

const columns: TableColumn<Row>[] = [
  { id: 'name', header: 'Atividade', sortValue: (r) => r.name, rowHeader: true },
  { id: 'area', header: 'Área', sortValue: (r) => r.area },
  { id: 'state', header: 'Estado', cell: (r) => <StatusPill state={r.state} label={STATE[r.state]} /> },
  { id: 'evidence', header: 'Evidências', sortValue: (r) => r.evidence, align: 'end' },
];

const meta = {
  title: '04 Components/Dados/Table',
  component: Table<Row>,
  parameters: { components: ['Table'] },
  args: { caption: 'Atividades', columns, rows: ROWS, rowKey: (r) => r.id },
  argTypes: { columns: { control: false }, rows: { control: false }, density: { control: 'inline-radio', options: ['comfortable', 'compact'] } },
} satisfies Meta<typeof Table<Row>>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ canvas }) => {
    const th = canvas.getByRole('columnheader', { name: /Atividade/ });
    await userEvent.click(within(th).getByRole('button'));
    await expect(th).toHaveAttribute('aria-sort', 'ascending');
  },
};
export const Selecao: Story = {
  render: function Selecao(args) {
    const [keys, setKeys] = useState<Set<string>>(new Set(['ACT-01']));
    return <Table<Row> {...args} selection={{ keys, onChange: setKeys, rowLabel: (r) => r.name }} />;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: /Diagnóstico/ }));
    await expect(canvas.getByRole('checkbox', { name: /Diagnóstico/ })).toBeChecked();
  },
};
export const Paginada: Story = { args: { pageSize: 3 } };
export const Compacta: Story = { args: { density: 'compact' } };
export const Estreita: Story = {
  parameters: { docs: { description: { story: 'Quando a tabela rola para o lado, a região recebe foco e as setas do teclado rolam o conteúdo.' } } },
  args: { columns: columns.map((c) => ({ ...c, sortValue: undefined, cell: c.cell ?? ((r: Row) => String(c.sortValue?.(r) ?? '')) })) },
  render: (args) => <div className="w-1/4 min-w-[var(--shell-sidebar-w)]"><Table<Row> {...args} /></div>,
  play: async ({ canvas }) => {
    const region = await canvas.findByRole('region', { name: 'Atividades' });
    await userEvent.tab();
    await expect(region).toHaveFocus();
  },
};
export const Carregando: Story = { args: { loading: true } };
export const Vazia: Story = { args: { rows: [], empty: <EmptyState title="Nenhuma atividade" description="Crie a primeira para começar." /> } };
