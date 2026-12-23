import type { Meta, StoryObj } from '@storybook/react-vite';
import { NetworkViz } from '@organon/ui/charts';
import { Button, Card, Chip, Heading, Text } from '@organon/ui';
import { specOf } from '../../src/fixtures/viz';
import { CanvasTemplate } from '../../src/templates';
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Canvas',
  parameters: { layout: 'fullscreen', template: 'canvas', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = {
  render: () => (
    <main>
      <CanvasTemplate
        bar={<><h1 className="text-title">Modelo do sistema</h1><Chip>Rascunho</Chip><Button size="sm" className="ml-auto">Pedir revisão</Button></>}
        library={<Card pad="density"><Heading level={2} size="h4">Biblioteca</Heading><ul className="text-body text-muted"><li>Ator</li><li>Conceito</li><li>Estoque</li></ul></Card>}
        canvas={<Card pad="density" className="h-96"><NetworkViz spec={specOf('network')} label="Rede de conceitos" /></Card>}
        inspector={<Card pad="density"><Heading level={2} size="h4">Mobilidade</Heading><Text>Conceito ligado a 5 elementos.</Text></Card>}
      />
    </main>
  ),
};
