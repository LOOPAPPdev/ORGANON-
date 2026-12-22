import { useState } from 'react';
import {
  Banner, BulkActionBar, Button, Card, Col, ConfirmDialog, Diagram, FileDrop, FilterBar, GettingStarted, Grid, HelpTip, Input, LockedAction, ReorderList, SaveStatus, Table, Text,
  type FilterChip, type ReorderItem, type UploadItem,
} from '@organon/ui';

const SPANS = [[3, 3, 3, 3], [8, 4], [6, 6], [12]] as const;

/** Grid 12/8/4, comparação de densidade e o diagrama monocromático. */
export function FoundationsDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Grid aria-label="Composições do grid" role="group">
        {SPANS.flatMap((row, r) => row.map((s, i) => (
          <Col key={`${r}-${i}`} span={s}>
            <div className="flex min-h-[var(--space-12)] items-center justify-center rounded-field border border-line bg-bg-subtle text-label text-muted">{`${s}/12`}</div>
          </Col>
        )))}
      </Grid>
      <Grid>
        {(['comfortable', 'compact'] as const).map((d) => (
          <Col key={d} span={6} data-density={d}>
            <Card pad="density"><Text tone="default">{d === 'compact' ? 'Compacta: padding 16, linha 36' : 'Confortável: padding 20, linha 48'}</Text></Card>
          </Col>
        ))}
      </Grid>
      <Diagram
        className="max-w-2xl"
        title="Camadas do ÓRGANON"
        layers={[
          { id: 'app', kind: 'root', nodes: [{ title: 'ÓRGANON', items: ['App única'] }] },
          { id: 'prod', kind: 'modules', nodes: [{ title: 'POLIS', items: ['Landing', 'Workspace'] }, { title: 'ABAP', items: ['Projetos', 'Governança'] }] },
          { id: 'ui', kind: 'band', nodes: [{ title: '@organon/ui', items: ['Primitivas', 'Padrões', 'Shell'] }] },
          { id: 'ds', kind: 'core', nodes: [{ title: '@organon/design-system', items: ['Tokens', 'Temas', 'Marca'] }] },
        ]}
      />
    </div>
  );
}

interface Row { id: string; name: string; hours: number }
const ROWS: Row[] = [{ id: 'a', name: 'Exemplo A', hours: 12 }, { id: 'b', name: 'Exemplo B', hours: 1840 }, { id: 'c', name: 'Exemplo C', hours: 96 }];
const FILTERS: FilterChip[] = [{ id: 's', label: 'Status: ativo' }, { id: 'a', label: 'Área: jurídico' }];

/** Padrões de estado, dados e formulário, com dados de exemplo. */
export function PatternsDemo() {
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState(FILTERS);
  const [order, setOrder] = useState<ReorderItem[]>([{ id: '1', label: 'Primeiro' }, { id: '2', label: 'Segundo' }, { id: '3', label: 'Terceiro' }]);
  const [files, setFiles] = useState<UploadItem[]>([]);
  const [confirm, setConfirm] = useState(false);
  return (
    <Grid>
      <Col>
        <GettingStarted
          title="Primeiros passos (exemplo)"
          done={new Set(['1'])}
          onSkip={() => undefined}
          steps={[{ id: '1', title: 'Passo feito', desc: 'Marca e texto oculto "feito".', action: null }, { id: '2', title: 'Próximo passo', desc: 'Uma frase e uma ação.', action: null }]}
        />
      </Col>
      <Col span={6} className="flex flex-col gap-4">
        <Banner>Aviso que fica no contexto.</Banner>
        <Banner tone="warning">Atenção: ícone e texto, nunca só cor.</Banner>
        <div className="flex flex-wrap items-center gap-6"><SaveStatus state="saving" /><SaveStatus state="saved" /><SaveStatus state="error" /></div>
        <LockedAction label="Exportar" reason="Só administradores exportam." />
        <p className="flex items-center text-body text-text">Densidade <HelpTip term="densidade">Altura das linhas e espaço interno dos cards.</HelpTip></p>
        <Input label="Código de exemplo" placeholder="PRJ-02" validate={(v) => (/^PRJ-\d{2,3}$/.test(v) ? undefined : 'Use PRJ, hífen e 2 ou 3 números. Ex.: PRJ-02.')} />
        <div>
          <Button variant="secondary" onClick={() => setConfirm(true)}>Excluir exemplo</Button>
          <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={() => setConfirm(false)} title="Excluir exemplo" description="Demonstração: nada é apagado." confirmLabel="Excluir exemplo" />
        </div>
      </Col>
      <Col span={6} className="flex flex-col gap-4">
        <ReorderList label="Ordem de exemplo" items={order} onChange={setOrder} />
        <FileDrop
          label="Escolher arquivos"
          accept={['.pdf', '.png']}
          maxBytes={5 * 1024 * 1024}
          items={files}
          onFiles={(fs) => setFiles([...files, ...fs.map((f) => ({ id: `${f.name}-${f.lastModified}`, name: f.name, file: f }))])}
          onCancel={(id) => setFiles(files.filter((f) => f.id !== id))}
        />
      </Col>
      <Col className="flex flex-col gap-4">
        <FilterBar filters={filters} onRemove={(id) => setFilters(filters.filter((f) => f.id !== id))} onClear={() => setFilters([])} count={ROWS.length} />
        <Table
          caption="Tabela de exemplo"
          rows={ROWS}
          rowKey={(r) => r.id}
          pageSize={2}
          resizable
          selection={{ keys, onChange: setKeys, rowLabel: (r) => r.name }}
          columns={[
            { id: 'name', header: 'Nome', rowHeader: true, sortValue: (r) => r.name },
            { id: 'hours', header: 'Horas', align: 'end', sortValue: (r) => r.hours, cell: (r) => new Intl.NumberFormat('pt-BR').format(r.hours) },
          ]}
        />
        <BulkActionBar count={keys.size} onClear={() => setKeys(new Set())}><Button size="sm" variant="secondary">Exportar seleção</Button></BulkActionBar>
      </Col>
    </Grid>
  );
}
