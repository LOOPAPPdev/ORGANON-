import type { Meta, StoryObj } from '@storybook/react-vite';
import { Banner, Button, ErrorState, Input } from '@organon/ui';
import { PatternDocs } from '../../src/kit/template-docs';

const meta = {
  title: '05 Patterns/Erros',
  parameters: { pattern: 'erros', components: ['ErrorState', 'Banner', 'Input'], docs: { page: PatternDocs } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoCampo: Story = { name: 'No campo', render: () => <Input label="E-mail" defaultValue="ana@" error="Complete o e-mail, por exemplo ana@empresa.com." /> };
export const NaParte: Story = { name: 'Em uma parte da tela', render: () => <ErrorState title="Não foi possível ler a planilha" description="A conexão expirou. O resto da tela continua funcionando." onRetry={() => undefined} /> };
export const NoEnvio: Story = { name: 'No envio', render: () => <Banner tone="danger" action={<Button size="sm" variant="ghost">Tentar novamente</Button>}>A atividade não foi salva. O texto continua no formulário.</Banner> };
