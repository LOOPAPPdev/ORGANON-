import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, Textarea } from '@organon/ui';

const meta = {
  title: '04 Components/Formulários/Textarea',
  component: Textarea,
  parameters: { components: ['Textarea'] },
  args: { rows: 4, placeholder: 'Descreva o objetivo' },
  render: (args) => <Field label="Objetivo"><Textarea {...args} /></Field>,
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Desabilitado: Story = { args: { disabled: true, defaultValue: 'Somente leitura.' } };
