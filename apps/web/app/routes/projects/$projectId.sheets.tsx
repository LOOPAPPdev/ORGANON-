import { data, Form, Link, useActionData, useLoaderData, useSubmit, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, ErrorState, Heading, PageHeader, SegmentedControl, Table, type TableColumn } from '@organon/ui';
import { actorFrom, sheetsConnection, SheetsNotConnectedError, spreadsheetIdFor, syncFrom, type SyncPreview, type SyncResult } from '@organon/abap-core/server';
import { SYNC_MODES, type FieldChange, type SyncMode } from '@organon/abap-core/governance';
import { getDb } from '@organon/database';
import { LoadingRows, Notice, ProjectRouteError } from './components/feedback';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { conflictKey, projectPath, SYNC_FIELD_LABEL, SYNC_MODE_LABEL } from './lib/labels';
import { usePending } from './lib/use-pending';

export function meta() {
  return [{ title: 'Planilha · ORGANON' }];
}

const RESOLVE_KEY = /^ACT-\d{2}:(status|priority|owner|due|notes)$/;

/** Planilha → app (somente leitura da aba DATA_Activities). IDs da planilha ficam no banco, nunca no Git. */
export async function loader({ context, params, request }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'activity.read', project.id);
  const svc = syncFrom(context, project);
  const cfg = context.cfg;
  const sheetId = spreadsheetIdFor(cfg, project);
  const mode = await svc.getMode();
  const returnTo = projectPath(project.id, 'sheets');
  const base = {
    projectId: project.id,
    mode,
    modes: [...SYNC_MODES] as SyncMode[],
    canSync: mayDo(context, 'sheets.sync', project.id),
    sourceKind: cfg.auth === 'dev-bypass' ? ('fixture' as const) : ('google' as const),
    connectUrl: cfg.google && cfg.tokenKey && cfg.auth === 'password' ? `/auth/sheets/connect?returnTo=${encodeURIComponent(returnTo)}` : null,
    spreadsheetUrl: sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/edit` : null,
    connection: await sheetsConnection(getDb(context.cloudflare.env.DB)),
    connected: new URL(request.url).searchParams.has('connected'),
  };
  try {
    // Modo automático: lê (e aplica o que não conflita) ao abrir, como no ABAP.
    const view: SyncPreview | SyncResult = mode === 'auto' && base.canSync ? await svc.sync({ mode: 'auto', actor: actorFrom(context) }) : await svc.preview();
    return { ...base, view, error: null, notConnected: false };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    const notConnected = e instanceof SheetsNotConnectedError;
    if (!notConnected && base.canSync) await svc.recordFailure(mode === 'auto' ? 'auto' : 'manual', actorFrom(context), message);
    return { ...base, view: null, error: message, notConnected };
  }
}

export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'sheets.sync', project.id);
  const svc = syncFrom(context, project);
  const form = await request.formData();
  const intent = form.get('intent');
  if (intent === 'mode') {
    const mode = String(form.get('mode'));
    if (!(SYNC_MODES as readonly string[]).includes(mode)) return data({ error: 'Modo inválido.' }, { status: 400 });
    await svc.setMode(mode as SyncMode, actorFrom(context));
    return { ok: `Modo: ${SYNC_MODE_LABEL[mode] ?? mode}.` };
  }
  if (intent === 'apply') {
    const resolve = form.getAll('resolve').map(String).filter((k) => RESOLVE_KEY.test(k));
    try {
      const r = await svc.sync({ mode: 'manual', actor: actorFrom(context), resolve });
      return { ok: `${r.applied.changes + r.applied.evidence} alteração(ões) aplicada(s).`, applied: r.applied.changes + r.applied.evidence };
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      await svc.recordFailure('manual', actorFrom(context), message);
      return data({ error: message }, { status: 502 });
    }
  }
  return data({ error: 'Ação desconhecida.' }, { status: 400 });
}

function ChangeTable({ items, caption, selectable, projectId }: { items: readonly FieldChange[]; caption: string; selectable?: boolean; projectId: string }) {
  const columns: TableColumn<FieldChange>[] = [
    ...(selectable
      ? [{
          id: 'use',
          header: 'Usar planilha?',
          cell: (c: FieldChange) => (
            <input type="checkbox" name="resolve" value={conflictKey(c)} className="size-5" aria-label={`Usar valor da planilha em ${c.activityId} ${SYNC_FIELD_LABEL[c.field] ?? c.field}`} />
          ),
        }]
      : []),
    { id: 'act', header: 'Atividade', rowHeader: true, cell: (c) => <Link className="inline-flex min-h-[var(--hit-min)] min-w-[var(--hit-min)] items-center whitespace-nowrap font-mono text-action underline" to={projectPath(projectId, `activities/${c.activityId}`)}>{c.activityId}</Link> },
    { id: 'field', header: 'Campo', cell: (c) => SYNC_FIELD_LABEL[c.field] ?? c.field },
    { id: 'from', header: 'App', cell: (c) => c.from || '—' },
    { id: 'to', header: 'Planilha', cell: (c) => <span className="font-[var(--weight-title)]">{c.to || '—'}</span> },
    ...(selectable ? [{ id: 'base', header: 'Última leitura', cell: (c: FieldChange) => <span className="text-muted">{c.base ?? '—'}</span> }] : []),
  ];
  return <Table caption={caption} columns={columns} rows={items} rowKey={(c) => conflictKey(c)} density="compact" />;
}

export default function Sheets() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { busy, reloading } = usePending();
  const submit = useSubmit();
  const v = d.view as SyncPreview | SyncResult | null;
  const result = v && 'applied' in v ? (v as SyncResult) : null;
  const pending = v && !result ? v.plan.changes : [];
  const conflicts = v ? (result ? result.skippedConflicts : v.plan.conflicts) : [];
  const evidence = v?.plan.evidence ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Planilha (Google Sheets → app)"
        subtitle="Leitura somente da aba DATA_Activities: Status, Priority, Owner, Due, Evidence e Notes. O app nunca escreve na planilha."
        actions={d.spreadsheetUrl ? <Button href={d.spreadsheetUrl} target="_blank" rel="noreferrer" variant="secondary">Abrir planilha</Button> : undefined}
      />

      {d.connected && <Notice tone="ok">Google Sheets conectado.</Notice>}
      {actionData && 'error' in actionData && <Notice tone="error">{actionData.error}</Notice>}
      {actionData && 'ok' in actionData && <Notice tone="ok" testId="apply-result">{actionData.ok}</Notice>}

      <Card pad="density" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {d.canSync ? (
            <SegmentedControl
              kind="choice"
              label="Modo de sincronização"
              items={d.modes.map((m) => ({ id: m, label: SYNC_MODE_LABEL[m] ?? m }))}
              value={d.mode}
              onChange={(m) => submit({ intent: 'mode', mode: m }, { method: 'post' })}
            />
          ) : (
            <p className="text-body">Modo: {SYNC_MODE_LABEL[d.mode] ?? d.mode}</p>
          )}
          <Button href={projectPath(d.projectId, 'sheets')} variant="secondary" size="sm">Recarregar da planilha</Button>
        </div>
        <p className="text-label text-muted" data-testid="sheet-source">
          Fonte: {v?.source.label ?? (d.sourceKind === 'fixture' ? 'Fixture local (desenvolvimento)' : 'Google Sheets')}
          {v && ` · lida em ${v.readAt.slice(0, 16).replace('T', ' ')} · ${v.rowCount} linhas`}
          {d.connection && ` · conectada por ${d.connection.email}`}
        </p>
      </Card>

      {reloading && <LoadingRows label="Lendo a planilha…" />}

      {d.error && (
        <div className="flex flex-col items-center gap-4">
          <ErrorState title={d.notConnected ? 'Planilha não conectada' : 'Falha ao ler a planilha'} description={d.error} />
          {d.connectUrl && <Button href={d.connectUrl}>Conectar Google Sheets</Button>}
        </div>
      )}

      {v && !reloading && (
        <>
          {result && (
            <Notice tone="ok" testId="auto-result">
              Leitura automática: {result.applied.changes + result.applied.evidence} alteração(ões) aplicada(s) agora.
            </Notice>
          )}
          {!result && (
            <Form method="post" className="flex flex-col gap-4">
              <input type="hidden" name="intent" value="apply" />
              <Card pad="density" className="flex flex-col gap-4">
                <Heading level={2} size="h3">Alterações da planilha a aplicar ({pending.length + evidence.length})</Heading>
                {pending.length > 0 ? (
                  <ChangeTable items={pending} caption="Alterações a aplicar" projectId={d.projectId} />
                ) : (
                  <p className="text-body text-muted">Nenhuma alteração de campo.</p>
                )}
                {evidence.length > 0 && (
                  <ul className="flex flex-col gap-1 text-body">
                    {evidence.map((e) => (
                      <li key={e.activityId + e.ref}>+ evidência em <span className="font-mono">{e.activityId}</span>: <span className="break-all">{e.ref}</span></li>
                    ))}
                  </ul>
                )}
                {conflicts.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <Heading level={3} size="h4">Conflitos ({conflicts.length}): alterados no app e na planilha</Heading>
                    <ChangeTable items={conflicts} caption="Conflitos" selectable projectId={d.projectId} />
                  </div>
                )}
                {d.canSync && (
                  <div>
                    <Button type="submit" loading={busy} disabled={busy || pending.length + evidence.length + conflicts.length === 0}>Aplicar no app</Button>
                  </div>
                )}
              </Card>
            </Form>
          )}
          {result && conflicts.length > 0 && (
            <Card pad="density" className="flex flex-col gap-3">
              <Heading level={2} size="h3">Conflitos não aplicados ({conflicts.length})</Heading>
              <p className="text-body text-muted">O modo automático nunca sobrescreve uma alteração feita no app. Troque para “Prévia + Aplicar” para decidir.</p>
              <ChangeTable items={conflicts} caption="Conflitos" projectId={d.projectId} />
            </Card>
          )}
          {(v.plan.issues.length > 0 || v.invalidEvidence.length > 0) && (
            <Card pad="density" className="flex flex-col gap-3">
              <Heading level={2} size="h3">Células inválidas na planilha ({v.plan.issues.length + v.invalidEvidence.length})</Heading>
              <ul className="flex flex-col gap-1 text-body" data-testid="sheet-issues">
                {v.plan.issues.map((i) => <li key={`${i.id}${i.field}${i.row}`}><span className="font-mono">{i.id}</span> · {i.field} “{i.value}”: {i.message}</li>)}
                {v.invalidEvidence.map((i) => <li key={i.activityId + i.ref}><span className="font-mono">{i.activityId}</span> · Evidence “{i.ref}”: {i.message}</li>)}
              </ul>
            </Card>
          )}
          {(v.plan.unknownIds.length > 0 || v.plan.missingIds.length > 0) && (
            <p className="text-body text-muted">
              {v.plan.unknownIds.length > 0 && `IDs só na planilha (ignorados): ${v.plan.unknownIds.join(', ')}. `}
              {v.plan.missingIds.length > 0 && `IDs ausentes da planilha: ${v.plan.missingIds.join(', ')}.`}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
