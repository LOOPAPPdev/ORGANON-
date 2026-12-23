import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, Button, Card, Col, Grid, Heading, Input, Text } from '@organon/ui';
import { LandingTemplate } from '../../src/templates';
import { TemplateDocs } from '../../src/kit/template-docs';

const meta = {
  title: '06 Layouts & Templates/Landing Page',
  parameters: { layout: 'fullscreen', template: 'landing', docs: { page: TemplateDocs, story: { inline: false, height: '640' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receita: Story = {
  render: () => (
    <LandingTemplate
      hero={<div className="flex max-w-3xl flex-col items-start gap-[var(--space-6)]"><Heading level={1} size="display">Decisões com evidência</Heading><Text variant="body-lg">O agente prepara a análise. Uma pessoa confere e decide.</Text><Button size="lg" href="#contato">Pedir demonstração</Button></div>}
      sections={[
        { id: 'como', title: 'Como funciona', subtitle: 'Três passos, do texto à decisão.', body: <Grid>{['Envie o texto', 'Acompanhe os agentes', 'Decida com a evidência'].map((t) => <Col key={t} span={4}><Card pad="density" className="h-full"><Heading level={3} size="h4">{t}</Heading></Card></Col>)}</Grid> },
        { id: 'faq', title: 'Perguntas frequentes', body: <Accordion items={[{ q: 'Quem aprova?', a: 'Sempre uma pessoa.' }, { q: 'Os dados ficam separados?', a: 'Sim, por projeto.' }]} /> },
        { id: 'contato', title: 'Fale com a equipe', body: <Card pad="density" className="mx-auto w-full max-w-md"><form className="flex flex-col gap-[var(--space-4)]"><Input label="E-mail" type="email" /><Button type="button" fullWidth>Pedir demonstração</Button></form></Card> },
      ]}
    />
  ),
};
