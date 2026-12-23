import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { ArrowRight, Plus } from 'lucide-react';
import { Button, Spinner } from '@organon/ui';

const meta = {
  title: '04 Components/Ações/Button',
  component: Button,
  parameters: { components: ['Button', 'Spinner'], docs: { description: { component: 'Pílula. Uma única primária por seção. Com `href`, vira link nativo.' } } },
  args: { children: 'Criar projeto', variant: 'primary', size: 'md', onClick: fn() },
  argTypes: { variant: { control: 'select', options: ['primary', 'secondary', 'ghost', 'outline', 'inverse'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primaria: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Criar projeto' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
export const Variantes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-4)]">
      <Button>Primária</Button><Button variant="secondary">Secundária</Button><Button variant="outline">Contorno</Button><Button variant="ghost">Fantasma</Button>
    </div>
  ),
};
/** `inverse` existe para fundos escuros. */
export const Inversa: Story = { render: () => <div data-theme="light" className="inline-flex rounded-panel bg-brand-blue p-[var(--space-8)]"><Button variant="inverse">Entrar</Button></div> };
export const Tamanhos: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]"><Button size="sm">Pequeno</Button><Button size="md">Médio</Button><Button size="lg">Grande</Button></div> };
export const Estados: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]"><Button>Normal</Button><Button loading>Salvando</Button><Button disabled>Desabilitado</Button></div> };
export const ComIcone: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]"><Button iconLeft={<Plus aria-hidden className="size-4" />}>Nova atividade</Button><Button variant="outline" iconRight={<ArrowRight aria-hidden className="size-4" />}>Continuar</Button></div> };
export const ComoLink: Story = { render: () => <Button href="#destino" variant="secondary">Ver projetos</Button> };
export const LarguraTotal: Story = { args: { fullWidth: true } };
export const Carregando: Story = { name: 'Spinner', render: () => <p className="flex items-center gap-[var(--space-2)] text-body"><Spinner />Carregando atividades</p> };
