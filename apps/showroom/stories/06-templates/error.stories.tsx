import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, EmptyState, ErrorState } from '@organon/ui';
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Erro e não encontrado',
  parameters: { layout: 'fullscreen', template: 'error', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = { render: () => <><h1 className="sr-only">Falha ao carregar</h1><ErrorState title="Não foi possível abrir o projeto" description="O servidor demorou a responder." onRetry={() => undefined} /></> };
export const NaoEncontrado: Story = { render: () => <><h1 className="sr-only">Página não encontrada</h1><EmptyState title="Esta página não existe" description="O endereço mudou ou foi digitado errado." action={<Button href="#hub">Voltar ao início</Button>} /></> };
