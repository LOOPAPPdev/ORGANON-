// A-R17 · /abap/showcase — catalog of @organon/ui (ADR-0001: the single component source).
// Replaces the ABAP showcase, which rendered the old ABAP design-system registry (now out).
// Every example is a live component from @organon/ui; no local styles.
import { Inbox } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  Accordion,
  Avatar,
  Button,
  Card,
  Chip,
  Dialog,
  EmptyState,
  ErrorState,
  EvidenceTag,
  Field,
  Heading,
  Input,
  ListRow,
  Select,
  Skeleton,
  StatusPill,
  Switch,
  Table,
  Tabs,
  Text,
  Textarea,
  Tooltip,
  useToast,
  type EvidenceKind,
  type StatusState,
  type TableColumn,
} from '@organon/ui';
import { BarsViz } from '@organon/ui/charts';
import { Screen } from './lib/screen';

export function meta() {
  return [{ title: 'Catálogo de componentes · ABAP · ORGANON' }];
}

const STATES: StatusState[] = ['pendente', 'pronta', 'executando', 'concluida', 'bloqueada', 'erro'];
const STATE_LABEL: Record<StatusState, string> = { pendente: 'Pendente', pronta: 'Pronta', executando: 'Processando…', concluida: 'Concluída', bloqueada: 'Bloqueada', erro: 'Erro' };
const KINDS: EvidenceKind[] = ['extraido', 'inferido', 'simulado', 'validado'];

interface Row {
  id: string;
  area: string;
  done: number;
}
const ROWS: Row[] = [
  { id: 'ACT-01', area: 'Governança', done: 3 },
  { id: 'ACT-02', area: 'Processos', done: 1 },
  { id: 'ACT-03', area: 'Dados', done: 2 },
];
const COLUMNS: TableColumn<Row>[] = [
  { id: 'id', header: 'Atividade', sortValue: (r) => r.id, rowHeader: true },
  { id: 'area', header: 'Área', sortValue: (r) => r.area },
  { id: 'done', header: 'Concluídas', sortValue: (r) => r.done, align: 'end' },
];

function Entry({ id, name, family, children }: { id: string; name: string; family: string; children: ReactNode }) {
  return (
    <li id={`ui-${id}`}>
      <Card pad="density" className="flex flex-col gap-4" data-component={id}>
        <div className="flex items-baseline justify-between gap-2">
          <Heading level={3} size="h3">{name}</Heading>
          <span className="text-label text-muted">{family}</span>
        </div>
        <div className="flex flex-col gap-3">{children}</div>
      </Card>
    </li>
  );
}

export default function AbapShowcase() {
  const [seg, setSeg] = useState<'a' | 'b' | 'c'>('a');
  const [tab, setTab] = useState<'data' | 'notes'>('data');
  const [on, setOn] = useState(true);
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <Screen id="abap-showcase" eyebrow="@organon/ui" title="Catálogo de componentes" subtitle="Componentes do design system único do ORGANON, com estados reais. Fonte: packages/ui.">
      <ul className="grid gap-6 lg:grid-cols-2" data-testid="ui-catalog">
        <Entry id="button" name="Button" family="Primitives">
          <div className="flex flex-wrap gap-2">
            <Button>Primária</Button>
            <Button variant="secondary">Secundária</Button>
            <Button variant="outline">Contorno</Button>
            <Button variant="ghost">Fantasma</Button>
            <Button loading>Carregando</Button>
            <Button disabled>Desabilitado</Button>
          </div>
        </Entry>
        <Entry id="status-pill" name="StatusPill" family="Primitives">
          <div className="flex flex-wrap gap-2">
            {STATES.map((s) => (
              <StatusPill key={s} state={s} label={STATE_LABEL[s]} />
            ))}
          </div>
        </Entry>
        <Entry id="evidence-tag" name="EvidenceTag" family="Primitives">
          <div className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <EvidenceTag key={k} kind={k} />
            ))}
          </div>
        </Entry>
        <Entry id="chip" name="Chip · Avatar" family="Primitives">
          <div className="flex flex-wrap items-center gap-2">
            <Chip>Neutro</Chip>
            <Chip tone="action">Ação</Chip>
            <Chip tone="field">Campo</Chip>
            <Avatar initials="AB" />
          </div>
        </Entry>
        <Entry id="input" name="Input · Field · Select · Textarea" family="Forms">
          <Input label="Buscar" placeholder="Texto" />
          <Input label="Com erro" error="Campo obrigatório" />
          <Field label="Área" hint="Uma opção">
            <Select options={[{ value: 'g', label: 'Governança' }, { value: 'p', label: 'Processos' }]} />
          </Field>
          <Field label="Observação">
            <Textarea />
          </Field>
        </Entry>
        <Entry id="switch" name="Switch · Tabs" family="Forms">
          <Switch checked={on} onCheckedChange={setOn} label="Leitura automática da planilha" />
          {/* Tabs (not a bare SegmentedControl): every tab controls a panel that exists (axe aria-valid-attr-value). */}
          <Tabs
            items={[
              { id: 'a', label: 'Infográfico', content: <p className="text-cta text-text">Visão Infográfico.</p> },
              { id: 'b', label: 'BPMN', content: <p className="text-cta text-text">Visão BPMN.</p> },
              { id: 'c', label: 'Organograma', content: <p className="text-cta text-text">Visão Organograma.</p> },
            ]}
            value={seg}
            onChange={setSeg}
            label="Exemplo de visão"
          />
          <Tabs
            items={[
              { id: 'data', label: 'Dados', content: <p className="text-cta text-text">Conteúdo da aba Dados.</p> },
              { id: 'notes', label: 'Metanota', content: <p className="text-cta text-text">Conteúdo da aba Metanota.</p> },
            ]}
            value={tab}
            onChange={setTab}
            label="Exemplo de abas"
          />
        </Entry>
        <Entry id="table" name="Table" family="Data">
          <Table columns={COLUMNS} rows={ROWS} rowKey={(r) => r.id} caption="Exemplo de tabela ordenável" />
        </Entry>
        <Entry id="bars" name="BarsViz (charts)" family="Data">
          <BarsViz
            spec={{ kind: 'bars', unit: '%', max: 100, items: [{ id: 'g', label: 'Governança', value: 60 }, { id: 'p', label: 'Processos', value: 25 }, { id: 'd', label: 'Dados', value: 40 }] }}
            fraction={1}
            label="Exemplo: conclusão por área (ilustrativo)"
          />
          <Text variant="caption">Ilustrativo</Text>
        </Entry>
        <Entry id="feedback" name="Toast · Tooltip · Dialog" family="Feedback">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => toast.show('Agente gerado.', { tone: 'success' })}>Mostrar toast</Button>
            <Tooltip content="Ajuda curta">
              <Button variant="outline">Passe o mouse ou foque</Button>
            </Tooltip>
            <Button variant="outline" onClick={() => setOpen(true)}>Abrir diálogo</Button>
          </div>
          <Dialog open={open} onClose={() => setOpen(false)} title="Diálogo de exemplo" closeLabel="Fechar">
            <p className="text-body text-text">Conteúdo do diálogo.</p>
          </Dialog>
        </Entry>
        <Entry id="states" name="EmptyState · ErrorState · Skeleton" family="States">
          <EmptyState title="Nada por aqui" description="Estado vazio com uma ação." />
          <ErrorState title="Não foi possível carregar" description="Estado de erro: forma + ícone + texto." />
          <Skeleton shape="line" />
        </Entry>
        <Entry id="list-row" name="ListRow · Accordion" family="Composites">
          <ListRow icon={Inbox} title="Item de lista" desc="Ícone, título, descrição e chevron." href="#ui-list-row" />
          <Accordion items={[{ q: 'Pergunta', a: 'Resposta curta.' }]} defaultOpen={null} />
        </Entry>
      </ul>
    </Screen>
  );
}
