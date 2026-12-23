import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { PipelineStepper, RegionChips, RegionGrid, TechniqueHeader, WorkspaceFooter, WorkspaceHeader, type RegionId } from '@organon/ui/workspace';
import { Card, EvidenceTag, Heading, Text } from '@organon/ui';
import { PHASES, REGIONS } from '../../src/fixtures/demo';
import { WorkspaceTemplate } from '../../src/templates';
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Workspace de agentes',
  parameters: { layout: 'fullscreen', template: 'workspace', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = {
  render: function Demo() {
    const [id, setId] = useState<RegionId | null>(null);
    const grid = (layout: 'grid3x2' | 'focus') => <RegionGrid label="Regiões da Fase 01" layout={layout} regions={REGIONS} selected={id} onSelect={setId} onRetry={() => undefined} />;
    return (
      <main>
        <h1 className="sr-only">Mobilidade urbana</h1>
        <WorkspaceTemplate
          header={<WorkspaceHeader meta="Caso fictício" title="Mobilidade urbana" stepper={<PipelineStepper phases={PHASES} current="f1" onSelect={() => undefined} />} progress={{ done: 2, total: 6, pct: 33 }} />}
          technique={<TechniqueHeader eyebrow="Fase 01" title="Systems Thinking" objective="Entender o problema antes de propor." focus={{ technique: 'Ontologia', agent: 'Analista sistêmico', step: '2 de 4' }} />}
          chips={<div className="md:hidden"><RegionChips items={REGIONS.map((r) => ({ id: r.id, title: r.title, state: r.state }))} value={id} onChange={setId} /></div>}
          regions={<><div className="hidden h-full md:block">{grid('grid3x2')}</div><div className="h-full md:hidden">{grid('focus')}</div></>}
          aside={<Card pad="density" className="flex flex-col items-start gap-[var(--space-3)]"><Heading level={2} size="h4">Origem</Heading><EvidenceTag kind="inferido" /><Text>O agente inferiu este padrão. Confira antes de usar.</Text></Card>}
          footer={<WorkspaceFooter status="Executando Ontologia" counters="2 de 6 atividades" primary={{ label: 'Executar atividade', onClick: () => undefined }} />}
        />
      </main>
    );
  },
};
