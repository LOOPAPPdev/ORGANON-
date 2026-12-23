import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, Col, Grid, MasterDetail, Measure, Text } from '@organon/ui';

const meta = {
  title: '04 Components/Layout/Grid',
  component: Grid,
  parameters: { components: ['Grid', 'Col', 'MasterDetail', 'Measure'] },
} satisfies Meta<typeof Grid>;
export default meta;
type Story = StoryObj<typeof meta>;

/** 12 colunas a partir de 1024, 8 a partir de 768 e 4 abaixo. */
export const Vaos: Story = { render: () => <Grid>{([12, 9, 3, 8, 4, 6, 6, 3, 3, 3, 3] as const).map((s, i) => <Col key={i} span={s}><Card tone="soft" pad="density">{s}</Card></Col>)}</Grid> };
export const ComoLista: Story = { render: () => <Grid role="list">{['Projetos', 'Agentes', 'Evidências'].map((t) => <Col key={t} span={4} role="listitem"><Card pad="density">{t}</Card></Col>)}</Grid> };
export const MestreDetalhe: Story = { name: 'MasterDetail', render: () => <MasterDetail><Card pad="density">Lista</Card><Card pad="density">Detalhe</Card></MasterDetail> };
export const Leitura: Story = { name: 'Measure', render: () => <Measure><Text>A linha de leitura para em cerca de setenta caracteres. Depois disso, o olho demora mais para achar o começo da linha seguinte.</Text></Measure> };
