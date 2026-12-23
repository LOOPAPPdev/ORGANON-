import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { useState } from 'react';
import { SegmentedControl, TabPanel, Text } from '@organon/ui';

const meta = {
  title: '04 Components/Navegação/SegmentedControl',
  component: SegmentedControl<string>,
  parameters: { components: ['SegmentedControl'] },
  args: { label: 'Visão', value: 'lista', items: [], onChange: () => undefined },
} satisfies Meta<typeof SegmentedControl<string>>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  render: function Visao() {
    const [v, set] = useState<string>('lista');
    return <><SegmentedControl idBase="visao" label="Visão" items={[{ id: 'lista', label: 'Lista' }, { id: 'quadro', label: 'Quadro' }, { id: 'mapa', label: 'Mapa' }]} value={v} onChange={set} /><TabPanel idBase="visao" id={v}><Text>{`Painel: ${v}`}</Text></TabPanel></>;
  },
  play: async ({ canvas }) => {
    canvas.getByRole('tab', { name: 'Lista' }).focus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('tab', { name: 'Mapa' })).toHaveAttribute('aria-selected', 'true');
  },
};
