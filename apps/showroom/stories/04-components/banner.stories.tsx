import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Banner, Button } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/Banner',
  component: Banner,
  parameters: { components: ['Banner'] },
  args: { tone: 'info', children: 'O projeto foi arquivado.' },
  argTypes: { tone: { control: 'inline-radio', options: ['info', 'success', 'warning', 'danger'] }, action: { control: false } },
} satisfies Meta<typeof Banner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tons: Story = { render: () => <div className="flex flex-col gap-[var(--space-4)]"><Banner>O projeto foi arquivado.</Banner><Banner tone="success">Integração conectada.</Banner><Banner tone="warning">A sessão termina em 5 minutos.</Banner><Banner tone="danger">A sincronização falhou.</Banner></div> };
export const Dispensavel: Story = { args: { onDismiss: fn(), action: <Button size="sm" variant="ghost">Ver detalhes</Button> } };
