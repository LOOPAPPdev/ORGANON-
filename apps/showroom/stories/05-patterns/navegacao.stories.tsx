import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Bot, FolderKanban } from 'lucide-react';
import { ListRow, PageHeader, Tabs, Text } from '@organon/ui';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Navegação',
  parameters: { pattern: 'navegacao', components: ['PageHeader', 'Tabs', 'ListRow', 'AppShell'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const TrilhaEAbas: Story = {
  name: 'Trilha e abas',
  render: function Demo() {
    const [v, set] = useState<'resumo' | 'historico'>('resumo');
    return <div className="flex flex-col gap-[var(--space-6)]"><PageHeader title="Acme" breadcrumb={<nav aria-label="Trilha" className="text-label text-muted"><a href="#projetos" className="underline">Projetos</a></nav>} /><Tabs label="Projeto" value={v} onChange={set} items={[{ id: 'resumo', label: 'Resumo', content: <Text>14 atividades</Text> }, { id: 'historico', label: 'Histórico', content: <Text>3 mudanças</Text> }]} /></div>;
  },
};
export const ListaDeDestinos: Story = { name: 'Lista de destinos', render: () => <div><ListRow icon={FolderKanban} title="Projetos" desc="Atividades e evidências" href="#projetos" /><ListRow icon={Bot} title="Agentes" desc="Fluxos em execução" href="#agentes" divider={false} /></div> };
