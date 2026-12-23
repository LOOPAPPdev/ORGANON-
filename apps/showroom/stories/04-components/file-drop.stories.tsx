import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FileDrop } from '@organon/ui';

const meta = {
  title: '04 Components/Formulários/FileDrop',
  component: FileDrop,
  parameters: { components: ['FileDrop'] },
  args: { label: 'Documentos do projeto', accept: ['.pdf', '.docx'], maxBytes: 10_485_760, onFiles: fn() },
} satisfies Meta<typeof FileDrop>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Enviando: Story = { args: { items: [{ id: '1', name: 'ata.pdf', progress: 60 }, { id: '2', name: 'planta.pdf', progress: 100 }, { id: '3', name: 'video.pdf', error: 'O arquivo passa de 10 MB.' }], onCancel: fn() } };
