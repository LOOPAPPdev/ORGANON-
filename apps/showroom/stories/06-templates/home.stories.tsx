import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, GettingStarted, Heading, Text } from '@organon/ui';
import { HomeTemplate } from '../../src/templates';

const card = (t: string, d: string) => <a href={`#${t}`} className="block h-full rounded-panel"><Card interactive pad="density" className="h-full"><Heading level={3} size="h4">{t}</Heading><Text>{d}</Text></Card></a>;
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Home (Hub)',
  parameters: { layout: 'fullscreen', template: 'home', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = {
  render: () => (
    <HomeTemplate
      title="Início" subtitle="Escolha por onde continuar."
      start={<GettingStarted done={new Set(['p'])} onSkip={() => undefined} steps={[{ id: 'p', title: 'Abra um projeto', desc: 'Cada cliente tem o seu.', action: null }, { id: 'e', title: 'Registre uma evidência', desc: 'Ela prova a conclusão.', action: <Button size="sm" variant="outline">Ver atividades</Button> }]} />}
      groups={[{ id: 'g-trabalho', title: 'Trabalho', cards: [card('Projetos', 'Atividades e evidências'), card('Agentes', 'Fluxos em execução'), card('Studio', 'Modelos de interface')] }, { id: 'g-sistema', title: 'Sistema', cards: [card('Design system', 'Catálogo vivo'), card('Configurações', 'Acessos e integrações')] }]}
    />
  ),
};
