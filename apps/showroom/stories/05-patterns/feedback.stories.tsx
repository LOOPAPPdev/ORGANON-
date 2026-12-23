import type { Meta, StoryObj } from '@storybook/react-vite';
import { HelpTip, LockedAction, SaveStatus, StatusPill } from '@organon/ui';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Feedback',
  parameters: { pattern: 'feedback', components: ['SaveStatus', 'LockedAction', 'HelpTip', 'Banner'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const EstadoDoTrabalho: Story = { name: 'Estado do trabalho', render: () => <div className="flex flex-col gap-[var(--space-4)]"><SaveStatus state="saving" /><SaveStatus state="saved" /><StatusPill state="bloqueada" label="Bloqueada" /></div> };
export const SemPermissao: Story = { name: 'Ação sem permissão', render: () => <LockedAction label="Concluir atividade" reason="Falta registrar uma evidência." /> };
export const TermoExplicado: Story = { name: 'Termo explicado', render: () => <p className="text-body">Evidência <HelpTip term="evidência">Registro que prova a conclusão.</HelpTip></p> };
