import type { Meta, StoryObj } from '@storybook/react-vite';
import { EvidenceTag } from '@organon/ui';

const meta = {
  title: '04 Components/Feedback/EvidenceTag',
  component: EvidenceTag,
  parameters: { components: ['EvidenceTag'] },
  args: { kind: 'extraido' },
  argTypes: { kind: { control: 'inline-radio', options: ['extraido', 'inferido', 'simulado', 'validado'] } },
} satisfies Meta<typeof EvidenceTag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Tipos: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]"><EvidenceTag kind="extraido" /><EvidenceTag kind="inferido" /><EvidenceTag kind="simulado" /><EvidenceTag kind="validado" /></div> };
