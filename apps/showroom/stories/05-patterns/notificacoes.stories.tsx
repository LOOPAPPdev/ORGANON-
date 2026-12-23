import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Banner, Button, useToast } from '@organon/ui';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Notificações',
  parameters: { pattern: 'notificacoes', components: ['Toast', 'ToastProvider', 'Banner'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const ToastComDesfazer: Story = {
  name: 'Toast com desfazer',
  render: function Demo() {
    const toast = useToast();
    return <Button variant="outline" onClick={() => toast.show('2 atividades arquivadas', { tone: 'success', action: { label: 'Desfazer', onClick: () => undefined } })}>Arquivar atividades</Button>;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Arquivar atividades' }));
    await expect(await within(document.body).findByRole('button', { name: 'Desfazer' })).toBeVisible();
  },
};
export const AvisoPersistente: Story = { name: 'Aviso persistente', render: () => <Banner tone="warning" action={<Button size="sm" variant="ghost">Entrar de novo</Button>}>Sua sessão termina em 5 minutos.</Banner> };
