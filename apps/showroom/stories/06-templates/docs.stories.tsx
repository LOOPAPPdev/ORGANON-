import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, StatusPill, Text } from '@organon/ui';
import { DocsTemplate } from '../../src/templates';
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Catálogo',
  parameters: { layout: 'fullscreen', template: 'docs', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = {
  render: () => <DocsTemplate title="Catálogo" subtitle="Cada seção mostra o componente real." sections={[{ id: 'd-acoes', title: 'Ações', body: <div className="flex gap-[var(--space-3)]"><Button>Primária</Button><Button variant="outline">Contorno</Button></div> }, { id: 'd-estados', title: 'Estados', body: <div className="flex"><StatusPill state="pronta" label="Pronta" /></div> }, { id: 'd-texto', title: 'Texto', body: <Text>Frases curtas e diretas.</Text> }]} />,
};
