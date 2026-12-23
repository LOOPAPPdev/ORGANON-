import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { WorkspaceFooter } from '@organon/ui/workspace';

const meta = {
  title: '04 Components/Workspace de agentes/WorkspaceFooter',
  component: WorkspaceFooter,
  parameters: { components: ['WorkspaceFooter'], layout: 'fullscreen' },
  args: { status: 'Pronto para executar', counters: '2 de 6 atividades', primary: { label: 'Executar atividade', onClick: fn() }, onReset: fn(), canReset: true, onBack: fn(), canBack: true, onRunPhase: fn(), onStopAuto: fn(), canAuto: true },
} satisfies Meta<typeof WorkspaceFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Automatico: Story = { args: { auto: true, status: 'Executando a fase' } };
export const Bloqueado: Story = { args: { primary: { label: 'Avançar para a Fase 02', disabled: true, onClick: fn() }, status: 'Falta 1 atividade' } };
