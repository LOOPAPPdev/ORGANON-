import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bot, FolderKanban, Settings } from 'lucide-react';
import { ListRow } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/ListRow',
  component: ListRow,
  parameters: { components: ['ListRow'] },
  args: { icon: FolderKanban, title: 'Projetos', desc: 'Atividades e evidências', href: '#projetos', variant: 'tile' },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof ListRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Lista: Story = { render: () => <div><ListRow icon={FolderKanban} title="Projetos" desc="Atividades e evidências" href="#projetos" /><ListRow icon={Bot} title="Agentes" desc="Fluxos em execução" href="#agentes" /><ListRow icon={Settings} title="Configurações" desc="Acessos e integrações" href="#config" divider={false} /></div> };
export const Simples: Story = { args: { variant: 'plain' } };
