import type { Meta, StoryObj } from '@storybook/react-vite';
import { Diagram } from '@organon/ui';

const meta = {
  title: '04 Components/Dados/Diagram',
  component: Diagram,
  parameters: { components: ['Diagram'] },
  args: { title: 'Camadas do design system', layers: [
    { id: 'app', kind: 'root', nodes: [{ title: 'Rotas do app' }] },
    { id: 'mod', kind: 'modules', nodes: [{ title: 'Templates' }, { title: 'Padrões' }, { title: 'Componentes' }] },
    { id: 'core', kind: 'core', nodes: [{ title: 'Tokens' }] },
  ] },
} satisfies Meta<typeof Diagram>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
