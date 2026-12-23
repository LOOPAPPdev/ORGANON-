import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { BulkActionBar, Button } from '@organon/ui';

const meta = {
  title: '04 Components/Dados/BulkActionBar',
  component: BulkActionBar,
  parameters: { components: ['BulkActionBar'] },
  args: { count: 3, onClear: fn(), children: <Button size="sm" variant="secondary">Mudar status</Button> },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof BulkActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const UmItem: Story = { args: { count: 1 } };
