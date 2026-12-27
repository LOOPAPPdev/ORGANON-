import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen } from '../../src/kit/screen';
import { PageDocs } from '../../src/kit/template-docs';

const meta = {
  title: '07 Page Storyboard/Detalhamento',
  parameters: { layout: 'fullscreen', template: 'detail', docs: { page: PageDocs, story: { inline: false, height: '720' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Projeto: Story = screen('project');
export const Atividade: Story = screen('activity');
export const AtividadeSemEvidencia: Story = screen('activity-sem-evidencia');
export const Planilha: Story = screen('sheets');
export const PlanilhaDesconectada: Story = screen('sheets-desconectada');
export const Modelo: Story = screen('model');
export const Studio: Story = screen('studio');
export const AgenteAbap: Story = screen('abap-agent');
export const Execucao: Story = screen('run');
export const ExecucaoFalhou: Story = screen('run-falhou');
