import type { Meta, StoryObj } from '@storybook/react-vite';
import { LinesViz } from '@organon/ui/charts';
import { Button, Heading, ListRow } from '@organon/ui';
import { Bot, FileCheck } from 'lucide-react';
import { specOf } from '../../src/fixtures/viz';
import { DashboardTemplate } from '../../src/templates';
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Dashboard',
  parameters: { layout: 'fullscreen', template: 'dashboard', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = {
  render: () => (
    <DashboardTemplate
      title="Situação dos projetos" subtitle="Dados fictícios." actions={<Button>Ver atividades</Button>}
      kpis={[{ label: 'Projetos ativos', value: '4' }, { label: 'Em andamento', value: '18', note: '3 a mais que na semana passada' }, { label: 'Bloqueadas', value: '2' }, { label: 'Sem evidência', value: '5' }]}
      chart={<><Heading level={2} size="h4">Evolução</Heading><div className="h-72"><LinesViz spec={specOf('lines')} label="Evolução por cenário" /></div></>}
      side={<><Heading level={2} size="h4">Próximos passos</Heading><ListRow icon={FileCheck} title="Registrar evidências" desc="5 atividades" href="#evidencias" /><ListRow icon={Bot} title="Revisar agente" desc="1 saída espera decisão" href="#agente" divider={false} /></>}
    />
  ),
};
