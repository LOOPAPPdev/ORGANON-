import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button, GettingStarted } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/GettingStarted',
  component: GettingStarted,
  parameters: { components: ['GettingStarted'] },
  args: { onSkip: fn(), done: new Set(['p']), steps: [
    { id: 'p', title: 'Crie um projeto', desc: 'Ele reúne atividades e evidências.', action: <Button size="sm" variant="secondary">Criar</Button> },
    { id: 'a', title: 'Registre uma evidência', desc: 'Um link ou arquivo basta.', action: <Button size="sm" variant="secondary">Registrar</Button> },
  ] },
  argTypes: { steps: { control: false }, done: { control: false } },
} satisfies Meta<typeof GettingStarted>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Inicio: Story = { args: { done: new Set<string>() } };
