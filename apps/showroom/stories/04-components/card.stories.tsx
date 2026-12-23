import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, Col, Grid, Heading, Text } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/Card',
  component: Card,
  parameters: { components: ['Card'] },
  args: { tone: 'outline', pad: 'density', children: 'Um assunto por card.' },
  argTypes: { tone: { control: 'select', options: ['outline', 'muted', 'soft', 'panel', 'elevated'] }, pad: { control: 'inline-radio', options: ['none', 'density'] } },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tons: Story = { render: () => <Grid>{(['outline', 'muted', 'soft', 'panel', 'elevated'] as const).map((t) => <Col key={t} span={4}><Card tone={t} pad="density">{t}</Card></Col>)}</Grid> };
export const Interativo: Story = { render: () => <a href="#projeto" className="block rounded-panel"><Card interactive pad="density"><Heading level={3} size="h4">Acme</Heading><Text>14 atividades</Text></Card></a> };
