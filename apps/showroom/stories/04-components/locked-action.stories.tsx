import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, LockedAction } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/LockedAction',
  component: LockedAction,
  parameters: { components: ['LockedAction'] },
  args: { label: 'Marcar como concluída', reason: 'Só uma pessoa da equipe conclui, e com evidência registrada.', request: <Button size="sm" variant="ghost">Pedir acesso</Button> },
  argTypes: { request: { control: false } },
} satisfies Meta<typeof LockedAction>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
