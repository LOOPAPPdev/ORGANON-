import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { ErrorState } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/ErrorState',
  component: ErrorState,
  parameters: { components: ['ErrorState'] },
  args: { title: 'Não foi possível ler a planilha', description: 'A conexão com o Google expirou. Tente de novo.', onRetry: fn() },
} satisfies Meta<typeof ErrorState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText('Não foi possível ler a planilha')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Tentar novamente' }));
    await expect(args.onRetry).toHaveBeenCalled();
  },
};
export const ComDetalhe: Story = { args: { detail: 'Código 503 · planilha' } };
