import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { useState } from 'react';
import { Button, Card, EvidenceTag, Heading, StatusPill, Text } from '@organon/ui';
import { RegionGrid } from '@organon/ui/workspace';
import { REGIONS } from '../../src/fixtures/demo';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Agentes e evidências',
  parameters: { pattern: 'agentes', components: ['EvidenceTag', 'LockedAction', 'RegionGrid', 'VizTable'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** O agente prepara. A escrita no Drive só acontece depois do clique de uma pessoa. */
export const AprovacaoHumana: Story = {
  name: 'Aprovação de uma pessoa',
  render: function Demo() {
    const [ok, setOk] = useState(false);
    return (
      <Card pad="density" className="flex max-w-xl flex-col items-start gap-[var(--space-4)]">
        <Heading level={2} size="h4">Gravar ata no Drive</Heading>
        <div className="flex flex-wrap gap-[var(--space-3)]"><EvidenceTag kind="inferido" /><StatusPill state={ok ? 'concluida' : 'pendente'} label={ok ? 'Aprovado por você' : 'Espera aprovação'} /></div>
        <Text>O agente redigiu a ata. Leia antes de gravar.</Text>
        {!ok && <div className="flex flex-wrap gap-[var(--space-3)]"><Button onClick={() => setOk(true)}>Aprovar e gravar</Button><Button variant="outline">Pedir ajuste</Button></div>}
      </Card>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Espera aprovação')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Aprovar e gravar' }));
    await expect(canvas.getByText('Aprovado por você')).toBeVisible();
  },
};
export const Execucao: Story = { name: 'Execução em regiões', render: () => <div className="h-[calc(var(--spacing)*170)]"><RegionGrid label="Regiões" layout="focus" regions={REGIONS} selected="B" onSelect={() => undefined} /></div> };
export const OrigemDoDado: Story = { name: 'Origem do dado', render: () => <div className="flex flex-wrap gap-[var(--space-3)]"><EvidenceTag kind="extraido" /><EvidenceTag kind="inferido" /><EvidenceTag kind="simulado" /><EvidenceTag kind="validado" /></div> };
