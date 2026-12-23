import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarsViz } from '@organon/ui/charts';
import { specOf } from '../../src/fixtures/viz';

const meta = {
  title: '04 Components/Gráficos/BarsViz',
  component: BarsViz,
  parameters: { components: ['BarsViz'] },
  args: { spec: specOf('bars'), label: 'Exemplo fictício', fraction: 1 },
  argTypes: { spec: { control: 'object' }, fraction: { control: { type: 'range', min: 0, max: 1, step: 0.25 } } },
  decorators: [(S) => <div className="mx-auto h-80 max-w-2xl"><S /></div>],
} satisfies Meta<typeof BarsViz>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
/** `fraction` revela o gráfico enquanto o agente trabalha. */
export const EmAndamento: Story = { args: { fraction: 0.5 } };
