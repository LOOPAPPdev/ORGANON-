import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { useState } from 'react';
import { Switch } from '@organon/ui';

const meta = {
  title: '04 Components/Formulários/Switch',
  component: Switch,
  parameters: { components: ['Switch'] },
  args: { label: 'Avisar por e-mail', checked: false, onCheckedChange: fn() },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  render: function Liga(args) {
    const [on, setOn] = useState(args.checked);
    return <Switch {...args} checked={on} onCheckedChange={setOn} />;
  },
  play: async ({ canvas }) => {
    const s = canvas.getByRole('switch', { name: /Avisar por e-mail/ });
    await userEvent.click(s);
    await expect(s).toHaveAttribute('aria-checked', 'true');
  },
};
export const Ligado: Story = { args: { checked: true } };
export const Desabilitado: Story = { args: { disabled: true } };
