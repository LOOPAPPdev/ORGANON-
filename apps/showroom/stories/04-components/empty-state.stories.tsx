import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, EmptyState } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/EmptyState',
  component: EmptyState,
  parameters: { components: ['EmptyState'] },
  args: { title: 'Nenhum projeto ainda', description: 'Crie o primeiro para reunir atividades e evidências.', action: <Button>Criar projeto</Button> },
  argTypes: { action: { control: false }, icon: { control: false } },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const SemAcao: Story = { args: { action: undefined, description: 'As evidências aparecem quando alguém as registra em uma atividade.' } };
