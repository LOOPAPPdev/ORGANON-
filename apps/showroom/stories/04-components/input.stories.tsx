import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Search } from 'lucide-react';
import { Input } from '@organon/ui';

const meta = {
  title: '04 Components/Formulários/Input',
  component: Input,
  parameters: { components: ['Input'] },
  args: { label: 'Nome do projeto', hint: 'Aparece no menu e nos relatórios.' },
  argTypes: { size: { control: 'inline-radio', options: ['md', 'lg'] }, leadingIcon: { control: false }, trailing: { control: false } },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
/** `validate` confere ao sair do campo, não a cada tecla. */
export const ValidacaoAoSair: Story = {
  args: { validate: (v: string) => (v.length < 3 ? 'Use ao menos 3 letras.' : undefined) },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Nome do projeto');
    await userEvent.type(input, 'ab');
    await userEvent.tab();
    await expect(await canvas.findByText('Use ao menos 3 letras.')).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
  },
};
export const Estados: Story = { render: () => <div className="flex flex-col gap-[var(--space-4)]"><Input label="Normal" /><Input label="Com ajuda" hint="Aparece no menu." /><Input label="Com erro" error="Informe o nome." /><Input label="Desabilitado" disabled defaultValue="Acme" /><Input label="Grande" size="lg" /></div> };
export const ComIcone: Story = { args: { label: 'Buscar', leadingIcon: <Search aria-hidden className="size-4" /> } };
