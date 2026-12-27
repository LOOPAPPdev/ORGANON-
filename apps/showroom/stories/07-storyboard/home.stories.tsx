import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen } from '../../src/kit/screen';
import { PageDocs } from '../../src/kit/template-docs';

const meta = {
  title: '07 Page Storyboard/Home',
  parameters: { layout: 'fullscreen', template: 'home', docs: { page: PageDocs, story: { inline: false, height: '720' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Hub: Story = screen('hub');
export const Sts5: Story = screen('sts5');
export const Sts5SemAcesso: Story = screen('sts5-sem-acesso');
export const AbapInicio: Story = screen('abap-home');
