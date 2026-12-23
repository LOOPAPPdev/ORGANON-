import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { OfflineBanner } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/OfflineBanner',
  component: OfflineBanner,
  parameters: { components: ['OfflineBanner'] },
} satisfies Meta<typeof OfflineBanner>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A história simula a queda da rede e a volta. */
export const Padrao: Story = {
  render: (args) => <div><OfflineBanner {...args} /><p className="p-[var(--space-4)] text-body text-muted">Com rede, nada aparece aqui.</p></div>,
  play: async ({ canvas }) => {
    const online = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine');
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false });
    window.dispatchEvent(new Event('offline'));
    await expect(await canvas.findByText(/Sem conexão/)).toBeVisible();
    if (online) Reflect.deleteProperty(navigator, 'onLine');
  },
};
