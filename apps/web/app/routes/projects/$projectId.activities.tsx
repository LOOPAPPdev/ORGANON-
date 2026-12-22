import { useEffect, useRef, useState } from 'react';
import { data, Form, Link, useActionData, useLoaderData, useSearchParams, useSubmit, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import {
  BulkActionBar, Button, Chip, Dialog, EmptyState, Field, FilterBar, HelpTip, PageHeader, ReorderList, Select, StatusPill, Table, downloadCsv, toCsv, useStoredState, useToast,
  type CsvCell, type TableColumn,
} from '@organon/ui';
import { ExportActions } from './components/export-actions';
import { LoadingRows, Notice, ProjectRouteError } from './components/feedback';
import { activityIdSchema, actorFrom, serviceFrom, statusChangeSchema } from '@organon/abap-core/server';
import { AREAS, FLAGS, STATUSES } from '@organon/abap-core/governance';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { projectPath, requiresEvidence, statusState } from './lib/labels';
import { usePending } from './lib/use-pending';

export interface ActivityRow {
  id: string;
  title: string;
  area: string;
  dependencyId: string | null;
  status: string;
  evidenceCount: number;
  flag: string | null;
}

export function meta() {
  return [{ title: 'Atividades · ORGANON' }];
}

export async function loader({ context, params, request }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'activity.read', project.id);
  const url = new URL(request.url);
  const area = url.searchParams.get('area') ?? '';
  const flag = url.searchParams.get('flag') ?? '';
  // Só as atividades DESTE projeto (serviceFrom é escopado por project.id).
  const all: ActivityRow[] = await serviceFrom(context, project).listEvaluated();
  const activities = all
    .filter((a) => (!area || a.area === area) && (!flag || a.flag === flag))
    .map(({ id, title, area: ar, dependencyId, status, evidenceCount, flag: fl }) => ({ id, title, area: ar, dependencyId, status, evidenceCount, flag: fl }));
  return { projectId: project.id, total: all.length, activities, area, flag, areas: [...AREAS] as string[], flags: [...FLAGS] as string[],
    // DONE/VERIFIED ficam fora do lote: exigem conferir a evidência na página da atividade.
    bulkStatuses: STATUSES.filter((x) => !requiresEvidence(x)) as string[], canWrite: mayDo(context, 'activity.write', project.id) };
}

const MAX_BULK = 50;
interface BulkResult { changed: { id: string; from: string; to: string }[]; skipped: string[]; undo: boolean; error?: string }
const refuse = (error: string) => data<BulkResult>({ changed: [], skipped: [], undo: false, error }, { status: 400 });

/** Muda o status de várias atividades. Nunca marca nem desmarca DONE/VERIFIED. Cada mudança entra no histórico. */
export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'activity.write', project.id);
  const form = await request.formData();
  let raw: unknown;
  try { raw = JSON.parse(String(form.get('changes') ?? '')); } catch { return refuse('Pedido inválido.'); }
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_BULK) return refuse(`Escolha de 1 a ${MAX_BULK} atividades.`);
  const wanted: { id: string; status: string }[] = [];
  for (const item of raw as { id?: unknown; status?: unknown }[]) {
    const id = activityIdSchema.safeParse(item?.id);
    const status = statusChangeSchema.safeParse({ status: item?.status });
    if (!id.success || !status.success) return refuse('Atividade ou status desconhecido.');
    if (requiresEvidence(status.data.status)) return refuse(`${status.data.status} só pode ser definido na página da atividade, com evidência.`);
    wanted.push({ id: id.data, status: status.data.status });
  }
  const service = serviceFrom(context, project);
  const now = new Map((await service.listEvaluated()).map((a) => [a.id as string, a.status as string]));
  const actor = actorFrom(context);
  const changed: BulkResult['changed'] = [];
  const skipped: string[] = [];
  for (const w of wanted) {
    const from = now.get(w.id);
    if (from === undefined || from === w.status || requiresEvidence(from)) { skipped.push(w.id); continue; }
    await service.changeStatus(w.id, w.status as (typeof STATUSES)[number], actor);
    changed.push({ id: w.id, from, to: w.status });
  }
  return { changed, skipped, undo: form.get('undo') === '1' } satisfies BulkResult;
}

export function FlagChip({ flag }: { flag: string | null }) {
  if (!flag) return <span className="text-muted">—</span>;
  return <Chip tone="field" leading={<span aria-hidden>⚑</span>}>{flag}</Chip>;
}

interface Preset { label: string; area: string; flag: string }
const CSV_HEAD = ['ID', 'Atividade', 'Área', 'Depende de', 'Status', 'Evidências', 'Alerta'];
const csvRow = (a: ActivityRow): CsvCell[] => [a.id, a.title, a.area, a.dependencyId, a.status, a.evidenceCount, a.flag];

export default function Activities() {
  const d = useLoaderData<typeof loader>();
  const result = useActionData() as BulkResult | undefined;
  const { busy, reloading } = usePending();
  const [params, setParams] = useSearchParams();
  const submit = useSubmit();
  const toast = useToast();
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState('IN PROGRESS');
  const [presets, setPresets] = useStoredState<Preset[]>('organon-activity-filters', []);
  const [order, setOrder] = useStoredState<string[]>('organon-activity-columns', []);
  const [arranging, setArranging] = useState(false);
  const told = useRef<unknown>(null);

  useEffect(() => {
    if (!result || told.current === result) return;
    told.current = result;
    if (result.error) return;
    const { changed, skipped, undo } = result;
    const kept = skipped.length > 0 ? ` ${skipped.length} sem mudança.` : '';
    setKeys(new Set());
    if (changed.length === 0) { toast.show(`Nada mudou.${kept}`); return; }
    const text = changed.length === 1 ? '1 atividade' : `${changed.length} atividades`;
    if (undo) { toast.show(`Desfeito em ${text}.`, { tone: 'success' }); return; }
    toast.show(`Status salvo em ${text}.${kept}`, {
      tone: 'success',
      action: { label: 'Desfazer', onClick: () => void submit({ undo: '1', changes: JSON.stringify(changed.map((c) => ({ id: c.id, status: c.from }))) }, { method: 'post' }) },
    });
  }, [result, submit, toast]);
  // A seleção só vale para as linhas à vista.
  useEffect(() => setKeys(new Set()), [d.area, d.flag]);

  const base: TableColumn<ActivityRow>[] = [
    { id: 'id', header: 'ID', sortValue: (a) => a.id, cell: (a) => <Link className="inline-flex min-h-[var(--hit-min)] min-w-[var(--hit-min)] items-center whitespace-nowrap font-mono text-action underline" to={projectPath(d.projectId, `activities/${a.id}`)}>{a.id}</Link> },
    { id: 'title', header: 'Atividade', sortValue: (a) => a.title, cell: (a) => <span className="block min-w-48">{a.title}</span> },
    { id: 'area', header: 'Área', sortValue: (a) => a.area },
    { id: 'dep', header: 'Depende de', cell: (a) => <span className="font-mono">{a.dependencyId ?? '—'}</span> },
    { id: 'status', header: 'Status', sortValue: (a) => a.status, cell: (a) => <span className="inline-flex min-w-max"><StatusPill state={statusState(a.status)} label={a.status} /></span> },
    { id: 'evidence', header: 'Evidências', align: 'end', sortValue: (a) => a.evidenceCount },
    { id: 'flag', header: 'Alerta', sortValue: (a) => a.flag ?? '', cell: (a) => <FlagChip flag={a.flag} /> },
  ];
  const rank = (id: string) => { const i = order.indexOf(id); return i < 0 ? base.length : i; };
  const columns = [...base].sort((a, b) => rank(a.id) - rank(b.id));

  const drop = (name: string) => { const next = new URLSearchParams(params); next.delete(name); setParams(next); };
  const active = [d.area && { id: 'area', label: `Área: ${d.area}` }, d.flag && { id: 'flag', label: `Alerta: ${d.flag}` }].filter((x) => !!x);
  const saved = presets.some((p) => p.area === d.area && p.flag === d.flag);
  const picked = d.activities.filter((a) => keys.has(a.id));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Atividades"
        subtitle="ACT-01…ACT-14 do modelo de governança deste projeto. DONE e VERIFIED só mudam na página da atividade, com evidência."
        actions={d.activities.length > 0 ? <ExportActions filename={`atividades-${d.projectId}.csv`} headers={CSV_HEAD} rows={() => d.activities.map(csvRow)} /> : undefined}
      />
      {result?.error && <Notice tone="error">{result.error}</Notice>}
      <Form method="get" className="flex flex-wrap items-end gap-4" aria-label="Filtrar atividades" data-print="hide">
        <Field label="Área" className="w-auto min-w-48">
          <Select name="area" defaultValue={d.area} key={`area-${d.area}`}>
            <option value="">Todas as áreas</option>
            {d.areas.map((a) => <option key={a} value={a}>{a}</option>)}
          </Select>
        </Field>
        <div className="flex items-end">
          <Field label="Alerta" className="w-auto min-w-48">
            <Select name="flag" defaultValue={d.flag} key={`flag-${d.flag}`}>
              <option value="">Qualquer</option>
              {d.flags.map((f) => <option key={f} value={f}>{f}</option>)}
            </Select>
          </Field>
          <HelpTip term="alerta">BLOCKED: parada. NO EVIDENCE: concluída sem prova. DEP PENDING: espera outra atividade. OVERDUE: passou do prazo.</HelpTip>
        </div>
        <Button type="submit" variant="secondary">Filtrar</Button>
        <Button variant="ghost" onClick={() => setArranging(true)}>Ordem das colunas</Button>
      </Form>
      {presets.length > 0 && (
        <nav aria-label="Filtros salvos" data-print="hide" className="flex flex-wrap items-center gap-[var(--space-2)]">
          <span className="text-label text-muted">Filtros salvos</span>
          {presets.map((p) => (
            <Button key={p.label} variant="outline" size="sm" onClick={() => setParams({ ...(p.area && { area: p.area }), ...(p.flag && { flag: p.flag }) })}>{p.label}</Button>
          ))}
          <Button variant="ghost" size="sm" onClick={() => { const before = presets; setPresets([]); toast.show('Filtros salvos apagados.', { action: { label: 'Desfazer', onClick: () => setPresets(before) } }); }}>Apagar salvos</Button>
        </nav>
      )}
      <FilterBar filters={active} onRemove={drop} onClear={() => setParams({})} count={d.activities.length} noun={['atividade', 'atividades']}>
        {active.length > 0 && !saved && (
          <Button variant="ghost" size="sm" onClick={() => setPresets([...presets, { label: [d.area, d.flag].filter(Boolean).join(' · '), area: d.area, flag: d.flag }])}>Salvar filtro</Button>
        )}
      </FilterBar>

      {reloading ? (
        <LoadingRows label="Carregando atividades…" />
      ) : d.total === 0 ? (
        <EmptyState title="Nenhuma atividade neste projeto" description="Projetos novos recebem as 14 atividades na criação. Verifique o projeto em Projetos." />
      ) : d.activities.length === 0 ? (
        <EmptyState
          title="Nenhuma atividade corresponde ao filtro"
          action={<Link className="inline-flex min-h-[var(--hit-min)] items-center text-cta text-action underline" to={projectPath(d.projectId, 'activities')}>Limpar filtros</Link>}
        />
      ) : (
        <Table
          caption="Atividades de governança"
          columns={columns}
          rows={d.activities}
          rowKey={(a) => a.id}
          storageKey="activities"
          pageSize={25}
          resizable
          selection={{ keys, onChange: setKeys, rowLabel: (a) => a.id }}
        />
      )}
      <BulkActionBar count={picked.length} onClear={() => setKeys(new Set())}>
        <Button variant="ghost" size="sm" onClick={() => downloadCsv(`atividades-${d.projectId}-selecao.csv`, toCsv(CSV_HEAD, picked.map(csvRow)))}>Exportar seleção</Button>
        {d.canWrite && (
          <>
            <Field label="Novo status" hideLabel className="w-auto min-w-48">
              <Select value={bulkStatus} onChange={(e) => setBulkStatus(e.currentTarget.value)} options={d.bulkStatuses.map((v) => ({ value: v, label: v }))} />
            </Field>
            <Button size="sm" loading={busy} onClick={() => void submit({ changes: JSON.stringify(picked.map((a) => ({ id: a.id, status: bulkStatus }))) }, { method: 'post' })}>Mudar status</Button>
          </>
        )}
      </BulkActionBar>
      <Dialog open={arranging} onClose={() => setArranging(false)} title="Ordem das colunas" closeLabel="Fechar">
        <div className="flex flex-col gap-[var(--space-4)]">
          <ReorderList label="Colunas da tabela" items={columns.map((c) => ({ id: c.id, label: String(c.header) }))} onChange={(x) => setOrder(x.map((i) => i.id))} />
          <div className="flex justify-between"><Button variant="ghost" onClick={() => setOrder([])}>Ordem padrão</Button><Button onClick={() => setArranging(false)}>Pronto</Button></div>
        </div>
      </Dialog>
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
