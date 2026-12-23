import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { useState } from 'react';
import { RegionChips, RegionGrid, type RegionId } from '@organon/ui/workspace';
import { REGIONS } from '../../src/fixtures/demo';

const meta = {
  title: '04 Components/Workspace de agentes/RegionGrid',
  component: RegionGrid,
  parameters: { components: ['RegionGrid', 'Region', 'RegionChips'] },
  args: { label: 'Regiões da Fase 01', regions: REGIONS, selected: null, onSelect: fn(), onRetry: fn() },
  argTypes: { regions: { control: false } },
  decorators: [(S) => <div className="h-[calc(var(--spacing)*170)]"><S /></div>],
} satisfies Meta<typeof RegionGrid>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Tentar novamente' }));
  },
};
export const UmaRegiao: Story = { name: 'Region (foco)', args: { layout: 'focus', selected: 'B' } };
export const Celular: Story = {
  name: 'RegionChips',
  globals: { viewport: { value: 'mobile' } },
  render: function Foco(args) {
    const [id, setId] = useState<RegionId>('A');
    return <div className="flex flex-col gap-[var(--space-4)]"><RegionChips items={REGIONS.map((r) => ({ id: r.id, title: r.title, state: r.state }))} value={id} onChange={setId} /><RegionGrid {...args} layout="focus" selected={id} onSelect={setId} /></div>;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('tab', { name: /Iceberg/ }));
    await expect(canvas.getByRole('tab', { name: /Iceberg/ })).toHaveAttribute('aria-selected', 'true');
  },
};
