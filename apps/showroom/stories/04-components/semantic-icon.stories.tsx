import type { Meta, StoryObj } from '@storybook/react-vite';
import { SEMANTIC_ICONS, SemanticIcon, type SemanticIconName } from '@organon/ui/icons';

const NAMES = Object.keys(SEMANTIC_ICONS) as SemanticIconName[];

const meta = {
  title: '04 Components/Marca e ícones/SemanticIcon',
  component: SemanticIcon,
  parameters: { components: ['SemanticIcon'] },
  args: { name: 'status.sucesso', variant: 'ui' },
  argTypes: { name: { control: 'select', options: NAMES }, variant: { control: 'inline-radio', options: ['ui', 'illustration'] } },
} satisfies Meta<typeof SemanticIcon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Navegacao: Story = { render: () => <ul className="flex flex-wrap items-center gap-[var(--space-4)]">{NAMES.filter((n) => n.startsWith('navegacao.')).map((n) => <li key={n} className="flex items-center gap-[var(--space-2)] text-caption"><SemanticIcon name={n} decorative />{n}</li>)}</ul> };
export const Ilustrado: Story = { args: { name: 'politicas.saude', variant: 'illustration' } };
