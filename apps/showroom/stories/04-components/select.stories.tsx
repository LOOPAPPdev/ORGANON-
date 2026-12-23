import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Field, Select } from '@organon/ui';
import { AREAS } from '../../src/fixtures/demo';

const meta = {
  title: '04 Components/Formulários/Select',
  component: Select,
  parameters: { components: ['Select'] },
  args: { placeholder: 'Escolha a área', options: AREAS.map((a) => ({ value: a, label: a })), defaultValue: '' },
  render: (args) => <Field label="Área"><Select {...args} /></Field>,
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ canvas }) => {
    await userEvent.selectOptions(canvas.getByLabelText('Área'), 'Dados');
    await expect(canvas.getByLabelText('Área')).toHaveValue('Dados');
  },
};
export const Grande: Story = { args: { size: 'lg' } };
export const Desabilitado: Story = { args: { disabled: true } };
