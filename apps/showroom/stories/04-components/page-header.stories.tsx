import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, PageHeader } from '@organon/ui';

const meta = {
  title: '04 Components/Layout/PageHeader',
  component: PageHeader,
  parameters: { components: ['PageHeader'] },
  args: { title: 'Projetos', subtitle: 'Tudo que a equipe está fazendo.', actions: <Button>Criar projeto</Button> },
  argTypes: { actions: { control: false }, breadcrumb: { control: false } },
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const ComTrilha: Story = { args: { breadcrumb: <nav aria-label="Trilha" className="text-label text-muted"><a href="#projetos" className="underline">Projetos</a> / Acme</nav>, title: 'Atividades', eyebrow: 'PRJ-02' } };
