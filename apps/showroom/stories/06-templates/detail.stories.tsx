import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, EvidenceTag, Heading, LockedAction, StatusPill, Text } from '@organon/ui';
import { DetailTemplate } from '../../src/templates';
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Detalhamento',
  parameters: { layout: 'fullscreen', template: 'detail', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = {
  render: () => (
    <DetailTemplate
      breadcrumb={<nav aria-label="Trilha" className="text-label text-muted"><a href="#atividades" className="underline">Atividades</a></nav>}
      eyebrow="ACT-03" title="Arquitetura da solução" subtitle={<StatusPill state="executando" label="Em revisão" />}
      main={<><Card pad="density"><Heading level={2} size="h4">Objetivo</Heading><Text>Definir módulos, integrações e limites.</Text></Card><Card pad="density" className="flex flex-col items-start gap-[var(--space-3)]"><Heading level={2} size="h4">Evidências</Heading><EvidenceTag kind="validado" /><Text>Documento revisado por Ana.</Text></Card></>}
      side={<Card pad="density" className="flex flex-col gap-[var(--space-3)]"><Heading level={2} size="h4">Ações</Heading><Button fullWidth>Registrar evidência</Button><LockedAction label="Concluir" reason="Falta a aprovação de uma pessoa." /></Card>}
    />
  ),
};
