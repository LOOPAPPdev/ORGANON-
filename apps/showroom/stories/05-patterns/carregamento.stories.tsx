import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, Skeleton, Table } from '@organon/ui';
import { ROWS, type Row } from '../../src/fixtures/demo';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Carregamento',
  parameters: { pattern: 'carregamento', components: ['Skeleton', 'Spinner', 'Table'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Esqueleto: Story = { name: 'Esqueleto com a forma final', render: () => <Card pad="density" aria-busy="true" className="flex flex-col gap-[var(--space-3)]"><Skeleton className="w-1/3" /><Skeleton /><Skeleton className="w-2/3" /></Card> };
export const Tabela: Story = { render: () => <Table<Row> loading caption="Atividades" rows={ROWS} rowKey={(r) => r.id} columns={[{ id: 'name', header: 'Atividade', sortValue: (r) => r.name }, { id: 'area', header: 'Área', sortValue: (r) => r.area }]} /> };
export const Envio: Story = { render: () => <Button loading>Salvando atividade</Button> };
