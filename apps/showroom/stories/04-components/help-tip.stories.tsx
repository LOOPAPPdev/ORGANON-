import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { HelpTip } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/HelpTip',
  component: HelpTip,
  parameters: { components: ['HelpTip'] },
  args: { term: 'evidência', children: 'Registro que prova a conclusão de uma atividade.' },
} satisfies Meta<typeof HelpTip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  render: (args) => <p className="flex min-h-32 items-start justify-center text-body">Evidência <HelpTip {...args} /></p>,
  play: async ({ canvas }) => {
    const b = canvas.getByRole('button', { name: 'O que é evidência?' });
    await userEvent.click(b);
    await expect(b).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(b).toHaveAttribute('aria-expanded', 'false');
  },
};
