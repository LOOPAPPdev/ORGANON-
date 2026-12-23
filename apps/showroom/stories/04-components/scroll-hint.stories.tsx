import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScrollHint } from '@organon/ui';

const meta = {
  title: '04 Components/Ações/ScrollHint',
  component: ScrollHint,
  parameters: { components: ['ScrollHint'] },
  args: { href: '#conteudo', label: 'Ver como funciona' },
} satisfies Meta<typeof ScrollHint>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
