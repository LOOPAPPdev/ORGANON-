import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, EmptyState } from '@organon/ui';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Estado vazio',
  parameters: { pattern: 'vazio', components: ['EmptyState'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const PrimeiroUso: Story = { name: 'Primeiro uso', render: () => <EmptyState title="Nenhum projeto ainda" description="Crie o primeiro para reunir atividades e evidências." action={<Button>Criar projeto</Button>} /> };
export const SemResultado: Story = { name: 'Filtro sem resultado', render: () => <EmptyState title="Nenhuma atividade bloqueada" description="Nada impede o trabalho agora." action={<Button variant="outline">Limpar filtros</Button>} /> };
