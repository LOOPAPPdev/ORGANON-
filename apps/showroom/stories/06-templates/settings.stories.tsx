import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button, StatusPill, Switch } from '@organon/ui';
import { SettingsTemplate } from '../../src/templates';
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Configurações',
  parameters: { layout: 'fullscreen', template: 'settings', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
  decorators: [(S) => <main className="px-[var(--gutter)] py-[var(--space-8)]"><S /></main>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = {
  render: function Demo() {
    const [on, setOn] = useState(true);
    return (
      <SettingsTemplate
        title="Configurações" subtitle="Acessos, integrações e avisos."
        panels={[
          { id: 'c-google', title: 'Google', desc: 'Lê a planilha do projeto.', body: <div className="flex flex-wrap items-center gap-[var(--space-4)]"><StatusPill state="concluida" label="Conectado" /><Button variant="outline" size="sm">Desconectar</Button></div> },
          { id: 'c-avisos', title: 'Avisos', desc: 'O que chega para você.', body: <Switch label="Avisar quando um agente terminar" checked={on} onCheckedChange={setOn} /> },
        ]}
      />
    );
  },
};
