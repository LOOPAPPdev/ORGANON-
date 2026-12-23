import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen } from '../../src/kit/screen';
import { PageDocs } from '../../src/kit/template-docs';

const meta = {
  title: '07 Page Storyboard/Catálogo',
  parameters: { layout: 'fullscreen', template: 'docs', docs: { page: PageDocs, story: { inline: false, height: '720' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const DesignSystem: Story = screen('design-system');
export const ShowcaseAbap: Story = screen('abap-showcase');
