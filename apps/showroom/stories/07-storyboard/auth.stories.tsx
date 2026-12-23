import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen } from '../../src/kit/screen';
import { PageDocs } from '../../src/kit/template-docs';

const meta = {
  title: '07 Page Storyboard/Autenticação',
  parameters: { layout: 'fullscreen', template: 'auth', docs: { page: PageDocs, story: { inline: false, height: '720' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Entrar: Story = screen('login');
export const EntrarComErro: Story = screen('login-erro');
export const Sair: Story = screen('logout');
