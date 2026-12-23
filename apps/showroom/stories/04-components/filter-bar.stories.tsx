import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { FilterBar } from '@organon/ui';

const meta = {
  title: '04 Components/Dados/FilterBar',
  component: FilterBar,
  parameters: { components: ['FilterBar'] },
  args: { filters: [{ id: 'area', label: 'Área: Dados' }, { id: 'state', label: 'Estado: Bloqueada' }], count: 2, noun: ['atividade', 'atividades'], onRemove: fn(), onClear: fn() },
} satisfies Meta<typeof FilterBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Remover filtro.*Dados/ }));
    await expect(args.onRemove).toHaveBeenCalledWith('area');
  },
};
export const SemFiltro: Story = { args: { filters: [], count: 14 } };
