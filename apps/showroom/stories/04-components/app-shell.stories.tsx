import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { AppShell, Logo, PageHeader, Text } from '@organon/ui';

const links = (names: string[]) => <ul className="flex flex-col gap-[var(--space-1)]">{names.map((n) => <li key={n}><a href={`#${n}`} className="flex min-h-[var(--hit-min)] items-center rounded-item px-[var(--space-3)] text-label text-muted hover:bg-field">{n}</a></li>)}</ul>;

const meta = {
  title: '04 Components/Layout/AppShell',
  component: AppShell,
  parameters: { components: ['AppShell'], layout: 'fullscreen', docs: { story: { inline: false, height: '640' } } },
  args: {
    persistKey: 'showroom-shell', header: <Logo />, nav: links(['Início', 'Projetos', 'Agentes']), navLabel: 'Áreas',
    aside: <Text>Propriedades do item em foco.</Text>, asideLabel: 'Inspector',
    children: <PageHeader title="Projetos" subtitle="O conteúdo da rota entra aqui." />,
  },
  argTypes: { header: { control: false }, nav: { control: false }, aside: { control: false }, children: { control: false } },
} satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('main')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Inspetor' })).toBeVisible();
  },
};
export const SemInspector: Story = { args: { aside: undefined } };
