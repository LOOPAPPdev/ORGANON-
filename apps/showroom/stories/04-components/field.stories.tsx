import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Field, Textarea } from '@organon/ui';

const meta = {
  title: '04 Components/Formulários/Field',
  component: Field,
  parameters: { components: ['Field'] },
  args: { label: 'Resumo', hint: 'Até 3 frases.', children: <Textarea /> },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ canvas }) => { await expect(canvas.getByLabelText(/Resumo/)).toHaveAccessibleDescription(/Até 3 frases/); },
};
export const ComErro: Story = { args: { error: 'Escreva um resumo.' } };
export const Obrigatorio: Story = { args: { required: true } };
