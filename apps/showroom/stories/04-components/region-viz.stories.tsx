import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { BrushProvider, ListViz, RegionViz, VizTable, useBrushHandlers } from '@organon/ui/charts';
import { specOf } from '../../src/fixtures/viz';

const meta = {
  title: '04 Components/Gráficos/RegionViz',
  component: RegionViz,
  parameters: { components: ['RegionViz', 'VizTable', 'BrushProvider'] },
  args: { spec: specOf('bars'), label: 'Exemplo fictício', fraction: 1 },
  argTypes: { spec: { control: false } },
  decorators: [(S) => <div className="mx-auto h-80 max-w-2xl"><S /></div>],
} satisfies Meta<typeof RegionViz>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const SemDados: Story = { args: { spec: null, emptyLabel: 'O agente ainda não começou.' } };
export const ComoTabela: Story = { name: 'VizTable', render: () => <VizTable spec={specOf('bars')} caption="Dados do gráfico" /> };
function Trecho() {
  const { active, handlers } = useBrushHandlers('s_mobilidade', 'doc');
  return <button type="button" className="min-h-[var(--hit-min)] text-body text-action underline" data-active={active} {...handlers}>mobilidade urbana</button>;
}
/** O trecho em foco destaca o item ligado a ele no gráfico. */
export const DestaqueLigado: Story = {
  name: 'BrushProvider',
  render: () => <BrushProvider><Trecho /><ListViz spec={specOf('list')} label="Itens extraídos" /></BrushProvider>,
  play: async ({ canvas }) => {
    const t = canvas.getByRole('button', { name: 'mobilidade urbana' });
    t.focus();
    await waitFor(() => expect(t).toHaveAttribute('data-active', 'true'));
  },
};
