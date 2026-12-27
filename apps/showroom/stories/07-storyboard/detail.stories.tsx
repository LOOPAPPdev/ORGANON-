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
export const Diagnostico: Story = screen('diagnostico');
export const DiagnosticoVazio: Story = screen('diagnostico-vazio');
export const DiagnosticoAsIs: Story = screen('diagnostico-as-is');
export const DiagnosticoToBe: Story = screen('diagnostico-to-be');
export const DiagnosticoExecucao: Story = screen('diagnostico-execucao');
export const DiagnosticoEspera: Story = screen('diagnostico-espera');
export const DiagnosticoResultado: Story = screen('diagnostico-resultado');
export const PacoteToBe: Story = screen('run-processo');
export const PacoteSts5: Story = screen('run-pacote');
export const Sts5Estudo: Story = screen('sts5-estudo');
export const Sts5Pensamento: Story = screen('sts5-pensamento');
export const Sts5Modelagem: Story = screen('sts5-modelagem');
export const Sts5Dinamica: Story = screen('sts5-dinamica');
export const Sts5DinamicaBloqueada: Story = screen('sts5-vazio');
export const Sts5Pratica: Story = screen('sts5-pratica');
