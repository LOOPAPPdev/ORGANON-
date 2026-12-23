import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Link } from 'lucide-react';
import { Button, Tooltip } from '@organon/ui';

const meta = {
  title: '04 Components/Overlay/Tooltip',
  component: Tooltip,
  parameters: { components: ['Tooltip'] },
  args: { content: 'Copia o endereço desta atividade', side: 'top', children: <Button variant="outline" aria-label="Copiar link"><Link aria-hidden className="size-4" /></Button> },
  argTypes: { children: { control: false } },
  decorators: [(S) => <div className="p-[var(--space-16)]"><S /></div>],
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Copiar link' })).toHaveFocus();
    await expect(await within(document.body).findByRole('tooltip')).toBeVisible();
  },
};
export const Abaixo: Story = { args: { side: 'bottom' } };
