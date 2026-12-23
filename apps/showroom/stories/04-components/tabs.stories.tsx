import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { useState } from 'react';
import { TabPanel, Tabs, Text } from '@organon/ui';

const meta = {
  title: '04 Components/Navegação/Tabs',
  component: Tabs<string>,
  parameters: { components: ['Tabs', 'TabPanel'] },
  args: { label: 'Atividade', value: 'resumo', items: [], onChange: () => undefined },
} satisfies Meta<typeof Tabs<string>>;
export default meta;
type Story = StoryObj<typeof meta>;

type Id = 'resumo' | 'evidencias';
const items = [{ id: 'resumo', label: 'Resumo', content: <Text>Objetivo e entrega.</Text> }, { id: 'evidencias', label: 'Evidências', content: <Text>Duas evidências registradas.</Text> }] as const;
export const Padrao: Story = {
  render: function Abas() {
    const [v, set] = useState<Id>('resumo');
    return <Tabs items={items} value={v} onChange={set} label="Atividade" />;
  },
  play: async ({ canvas }) => {
    canvas.getByRole('tab', { name: 'Resumo' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Evidências' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByText('Duas evidências registradas.')).toBeVisible();
  },
};
export const PainelSeparado: Story = {
  name: 'TabPanel',
  render: function Painel() {
    const [v, set] = useState<Id>('resumo');
    return <><Tabs idBase="demo" items={items.map(({ id, label }) => ({ id, label }))} value={v} onChange={set} label="Atividade" /><TabPanel idBase="demo" id={v}><Text>{`Painel: ${v}`}</Text></TabPanel></>;
  },
};
