import type { Meta, StoryObj } from '@storybook/react-vite';
import { Banner, Button, Input } from '@organon/ui';
import { AuthTemplate } from '../../src/templates';

const fields = <><Input label="E-mail" type="email" autoComplete="username" /><Input label="Senha" type="password" autoComplete="current-password" /><Button fullWidth>Entrar</Button></>;
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Autenticação',
  parameters: { layout: 'fullscreen', template: 'auth', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = { render: () => <AuthTemplate title="Entrar" intro="Use a conta da sua equipe.">{fields}</AuthTemplate> };
export const ComErro: Story = { render: () => <AuthTemplate title="Entrar"><Banner tone="danger">E-mail ou senha incorretos.</Banner>{fields}</AuthTemplate> };
