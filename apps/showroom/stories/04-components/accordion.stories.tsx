import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Accordion } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/Accordion',
  component: Accordion,
  parameters: { components: ['Accordion'] },
  args: { defaultOpen: 0, items: [{ q: 'O que é evidência?', a: 'O registro que prova a conclusão de uma atividade.' }, { q: 'Quem aprova?', a: 'Sempre uma pessoa. O agente só prepara.' }] },
} satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  play: async ({ canvas }) => {
    const second = canvas.getByRole('button', { name: /Quem aprova/ });
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(second);
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: /O que é evidência/ })).toHaveAttribute('aria-expanded', 'false');
  },
};
export const TudoFechado: Story = { args: { defaultOpen: null } };
