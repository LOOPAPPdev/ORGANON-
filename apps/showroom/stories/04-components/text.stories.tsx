import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/Text',
  component: Text,
  parameters: { components: ['Text'] },
  args: { children: 'Cada atividade guarda a sua evidência.', variant: 'body', tone: 'muted' },
} satisfies Meta<typeof Text>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Variantes: Story = { render: () => <div className="flex flex-col gap-[var(--space-4)]">{(['body-lg', 'body', 'body-sm', 'caption', 'micro'] as const).map((v) => <Text key={v} variant={v}>{`Texto na variante ${v}`}</Text>)}</div> };
export const Tons: Story = { render: () => <div className="flex flex-col gap-[var(--space-4)]"><Text tone="default">Principal</Text><Text tone="muted">Apoio</Text><Text tone="action">Ação</Text></div> };
/** O corte vem do token de limite; o texto completo fica em `title`. */
export const ComLimite: Story = { args: { limit: 'cardBody', children: 'O diagnóstico reúne entrevistas, documentos e dados do sistema atual para mostrar onde o processo perde tempo e qual decisão precisa de uma pessoa antes do próximo passo da equipe.' } };
