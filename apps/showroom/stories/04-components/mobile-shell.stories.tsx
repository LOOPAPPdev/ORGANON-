import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { FolderKanban, House } from 'lucide-react';
import { MobileNavItem, MobileShell, Text } from '@organon/ui';

const nav = <><MobileNavItem icon={<House aria-hidden className="size-5" />} label="Início" active href="#inicio" /><MobileNavItem icon={<FolderKanban aria-hidden className="size-5" />} label="Projetos" href="#projetos" /></>;

const meta = {
  title: '04 Components/Layout/MobileShell',
  component: MobileShell,
  parameters: { components: ['MobileShell', 'MobileNavItem'], layout: 'fullscreen', docs: { story: { inline: false, height: '640' } } },
  args: { title: 'Início', subtitle: 'Acme', bottomBar: nav, drawer: nav, drawerTitle: 'Menu', children: <Text>Conteúdo da tela.</Text> },
  argTypes: { bottomBar: { control: false }, drawer: { control: false }, actions: { control: false }, children: { control: false } },
  globals: { viewport: { value: 'mobile' } },
} satisfies Meta<typeof MobileShell>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /menu/i }));
    await expect(await within(document.body).findByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
  },
};
