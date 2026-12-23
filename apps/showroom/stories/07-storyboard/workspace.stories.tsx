import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen } from '../../src/kit/screen';
import { PageDocs } from '../../src/kit/template-docs';

const meta = {
  title: '07 Page Storyboard/Workspace de agentes',
  parameters: { layout: 'fullscreen', template: 'workspace', docs: { page: PageDocs, story: { inline: false, height: '720' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const PolisDashboard: Story = screen('polis-dashboard');
export const FalhaDeAgente: Story = screen('polis-dashboard-falha');
