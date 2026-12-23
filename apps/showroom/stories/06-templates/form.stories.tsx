import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Banner, Button, Field, Input, SaveStatus, Select, Textarea } from '@organon/ui';
import { AREAS } from '../../src/fixtures/demo';
import { FormTemplate } from '../../src/templates';

function Demo({ failed }: { failed?: boolean }) {
  const [state, setState] = useState<'idle' | 'dirty' | 'saved'>('idle');
  return (
    <div onChange={() => setState('dirty')}>
      <FormTemplate
        title="Nova atividade" status={<SaveStatus state={state} />} onSubmit={() => setState('saved')}
        error={failed && <Banner tone="danger">Não foi possível salvar. Confira os campos marcados.</Banner>}
        fields={<><Input label="Nome" hint="Comece com um verbo." error={failed ? 'Informe o nome.' : undefined} /><Field label="Área"><Select options={AREAS.map((a) => ({ value: a, label: a }))} placeholder="Escolha a área" defaultValue="" /></Field><Field label="Objetivo"><Textarea /></Field></>}
        submit={<><Button type="submit">Salvar atividade</Button><Button type="button" variant="ghost">Cancelar</Button></>}
      />
    </div>
  );
}
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Formulário',
  parameters: { layout: 'fullscreen', template: 'form', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = { render: () => <Demo /> };
export const ComErro: Story = { render: () => <Demo failed /> };
