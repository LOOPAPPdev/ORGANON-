import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button, Toast, ToastProvider, useToast } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/Toast',
  component: Toast,
  parameters: { components: ['Toast', 'ToastProvider'] },
  args: { item: { id: 1, message: 'Projeto criado', tone: 'success', duration: 0 }, onDismiss: fn() },
} satisfies Meta<typeof Toast>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tons: Story = { render: (args) => <div className="flex flex-col gap-[var(--space-4)]">{(['info', 'success', 'warning', 'danger'] as const).map((tone, i) => <Toast key={tone} item={{ id: i, message: `Aviso ${tone}`, tone, duration: 0 }} onDismiss={args.onDismiss} />)}</div> };
function Demo() {
  const toast = useToast();
  return <Button variant="outline" onClick={() => toast.show('Atividade arquivada', { tone: 'success', action: { label: 'Desfazer', onClick: () => undefined } })}>Arquivar atividade</Button>;
}
/** Uso real: `useToast()` dentro do `ToastProvider`. */
export const ComDesfazer: Story = {
  render: () => <ToastProvider><Demo /></ToastProvider>,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Arquivar atividade' }));
    await expect(await within(document.body).findByRole('button', { name: 'Desfazer' })).toBeVisible();
  },
};
