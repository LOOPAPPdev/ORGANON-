import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen } from '../../src/kit/screen';
import { PageDocs } from '../../src/kit/template-docs';

const meta = {
  title: '07 Page Storyboard/Erros',
  parameters: { layout: 'fullscreen', template: 'error', docs: { page: PageDocs, story: { inline: false, height: '720' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const SemAcesso: Story = screen('project-sem-acesso');
export const SecaoInexistente: Story = screen('project-not-found');
export const AbapInexistente: Story = screen('abap-not-found');
