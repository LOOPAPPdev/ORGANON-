import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen } from '../../src/kit/screen';
import { PageDocs } from '../../src/kit/template-docs';

const meta = {
  title: '07 Page Storyboard/Listagem',
  parameters: { layout: 'fullscreen', template: 'list', docs: { page: PageDocs, story: { inline: false, height: '720' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Projetos: Story = screen('projects');
export const ProjetosVazio: Story = screen('projects-vazio');
export const Atividades: Story = screen('activities');
export const AtividadesVazio: Story = screen('activities-vazio');
export const Evidencias: Story = screen('evidence');
export const Diagnosticos: Story = screen('diagnosticos');
export const Modelos: Story = screen('models');
export const StudioAbap: Story = screen('abap-studio');
export const Execucoes: Story = screen('runs');
export const ExecucoesSemCliente: Story = screen('runs-sem-cliente');
