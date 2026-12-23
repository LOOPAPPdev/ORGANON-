import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { PipelineStepper, WorkspaceHeader } from '@organon/ui/workspace';
import { PHASES } from '../../src/fixtures/demo';

const select = fn();

const meta = {
  title: '04 Components/Workspace de agentes/WorkspaceHeader',
  component: WorkspaceHeader,
  parameters: { components: ['WorkspaceHeader', 'PipelineStepper'], layout: 'fullscreen' },
  args: { meta: 'Caso fictício', title: 'Mobilidade urbana', stepper: <PipelineStepper phases={PHASES} current="f1" onSelect={select} />, progress: { done: 2, total: 6, pct: 33 } },
  argTypes: { stepper: { control: false }, brand: { control: false } },
} satisfies Meta<typeof WorkspaceHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Fases: Story = {
  name: 'PipelineStepper',
  render: () => <PipelineStepper phases={PHASES} current="f1" onSelect={select} />,
  play: async ({ canvas }) => {
    const locked = canvas.getByRole('button', { name: /Fase 02/ });
    await expect(locked).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(locked);
    await expect(select).not.toHaveBeenCalled();
  },
};
