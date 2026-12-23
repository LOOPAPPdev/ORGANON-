import type { Meta, StoryObj } from '@storybook/react-vite';
import { Container, Section, SectionHeader } from '@organon/ui';

const meta = {
  title: '04 Components/Layout/Section',
  component: Section,
  parameters: { components: ['Section', 'SectionHeader'], layout: 'fullscreen' },
  args: { labelledBy: 's-titulo', children: <Container><SectionHeader id="s-titulo" title="Do texto à decisão" subtitle="Cada resposta mostra de onde veio." /></Container> },
  argTypes: { children: { control: false }, tone: { control: 'inline-radio', options: ['default', 'subtle'] } },
} satisfies Meta<typeof Section>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Sutil: Story = { args: { tone: 'subtle' } };
export const Dividida: Story = { args: { children: <Container><SectionHeader id="s-titulo" align="split" title="Do texto à decisão" subtitle="O agente prepara a análise. A pessoa confere a evidência e decide." /></Container> } };
