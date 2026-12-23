import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading, InlineGlyph } from '@organon/ui';

const meta = {
  title: '04 Components/Conteúdo/InlineGlyph',
  component: InlineGlyph,
  parameters: { components: ['InlineGlyph'] },
  args: { glyph: 'spark', tint: 'viz4' },
} satisfies Meta<typeof InlineGlyph>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { render: (args) => <Heading level={2}>Decisões <InlineGlyph {...args} /> com evidência</Heading> };
export const Formas: Story = { render: () => <div className="flex flex-wrap items-center gap-[var(--space-4)]"><InlineGlyph glyph="spark" /><InlineGlyph glyph="orb" tint="soft" /><InlineGlyph glyph="stack" tint="viz3" /></div> };
