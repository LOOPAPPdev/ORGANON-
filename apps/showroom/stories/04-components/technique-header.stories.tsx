import type { Meta, StoryObj } from '@storybook/react-vite';
import { TechniqueHeader } from '@organon/ui/workspace';

const meta = {
  title: '04 Components/Workspace de agentes/TechniqueHeader',
  component: TechniqueHeader,
  parameters: { components: ['TechniqueHeader'] },
  args: { eyebrow: 'Fase 01', title: 'Systems Thinking', objective: 'Entender o problema antes de propor.', focus: { technique: 'Iceberg', agent: 'Analista sistêmico', step: '2 de 4' } },
} satisfies Meta<typeof TechniqueHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const SemFoco: Story = { args: { focus: null } };
