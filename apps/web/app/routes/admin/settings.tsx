import type { ReactNode } from 'react';
import {
  data,
  Form,
  isRouteErrorResponse,
  Link,
  useNavigation,
  useRouteError,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import {
  Button,
  Card,
  Container,
  EmptyState,
  ErrorState,
  Field,
  Heading,
  Input,
  PageHeader,
  Select,
  StatusPill,
  Table,
  Text,
  type TableColumn,
} from '@organon/ui';
import {
  AUTH_LABEL,
  canManageTokens,
  formatLastUsed,
  grantedScopes,
  MSG,
  ROLE_LABEL,
  sheetsConnectHref,
  sheetsPath,
  TOKEN_NAME_PATTERN,
  type TokenRole,
} from './settings.logic';
import { createToken, loadSettings, parseNewToken, revokeToken, type SettingsData, type TokenRow } from './settings.server';

/**
 * A-R18 — `/admin/settings`, refeita sobre `@organon/ui` a partir de ABAP `app/routes/settings.tsx` (repositório legado).
 * Regras preservadas: o token aparece UMA vez (só na resposta da action); a lista nunca mostra o valor;
 * só usuários interativos criam/revogam; tokens REST continuam só leitura (regra do Worker, `@organon/auth`).
 */

export function meta() {
  return [{ title: 'Configurações · ORGANON' }];
}

export function loader({ context, request }: LoaderFunctionArgs) {
  return loadSettings(context, request);
}

export type SettingsActionData =
  | { created: { token: string; name: string; role: TokenRole } }
  | { ok: string }
  | { error: string };

export async function action({ context, request }: ActionFunctionArgs) {
  if (!canManageTokens(context.user)) return data<SettingsActionData>({ error: MSG.forbidden }, { status: 403 });
  const form = await request.formData();
  const intent = form.get('intent');
  if (intent === 'token.create') {
    const input = parseNewToken(form);
    if (!input.ok) return data<SettingsActionData>({ error: input.error }, { status: 400 });
    const created = await createToken(context, input.value);
    return data<SettingsActionData>({ created }, { headers: { 'Cache-Control': 'no-store' } });
  }
  if (intent === 'token.revoke') {
    const id = form.get('id');
    const ok = await revokeToken(context, typeof id === 'string' ? id : '');
    return ok
      ? data<SettingsActionData>({ ok: MSG.revoked })
      : data<SettingsActionData>({ error: MSG.notFound }, { status: 404 });
  }
  return data<SettingsActionData>({ error: MSG.unknown }, { status: 400 });
}

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-line py-3 first:border-t-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <dt className="text-cta font-[var(--weight-title)] text-text">{k}</dt>
      <dd className="text-cta text-muted">{children}</dd>
    </div>
  );
}

function Panel({ id, title, children, ...rest }: { id: string; title: string; children: ReactNode; 'data-component-id'?: string }) {
  return (
    <Card tone="outline" radius="md" className="p-[var(--space-5)]" {...rest}>
      <section aria-labelledby={id} className="flex flex-col gap-[var(--space-4)]">
        <Heading id={id} level={2} size="h3">{title}</Heading>
        {children}
      </section>
    </Card>
  );
}

function Notice({ kind, children }: { kind: 'error' | 'ok'; children: string }) {
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className="flex flex-wrap items-center gap-2 rounded-field border border-line bg-field p-3"
    >
      <StatusPill state={kind === 'error' ? 'erro' : 'concluida'} label={kind === 'error' ? 'Erro' : 'Feito'} />
      <Text variant="body-sm" tone="default">{children}</Text>
    </div>
  );
}

function CreatedToken({ token }: { token: string }) {
  return (
    <div role="status" className="flex flex-col gap-3 rounded-field border border-warning bg-surface p-4" data-testid="token-created">
      <Text variant="body-sm" tone="default" className="font-[var(--weight-title)]">
        Copie agora: este token não será mostrado de novo.
      </Text>
      <pre className="overflow-x-auto rounded-field bg-field p-3 font-mono text-label text-text" data-testid="token-value">{token}</pre>
      <Text variant="body-sm">No seu computador, guarde em uma variável de ambiente (nunca no Git nem no chat):</Text>
      <pre className="overflow-x-auto rounded-field bg-field p-3 font-mono text-label text-text">{`export ABAP_TOKEN="${token}"`}</pre>
    </div>
  );
}

function columns(busy: boolean, revoking: FormDataEntryValue | null): TableColumn<TokenRow>[] {
  return [
    { id: 'name', header: 'Nome', rowHeader: true, cell: (t) => t.name, sortValue: (t) => t.name },
    { id: 'role', header: 'Permissão', cell: (t) => ROLE_LABEL[t.role] },
    { id: 'owner', header: 'Dono', cell: (t) => t.owner },
    { id: 'prefix', header: 'Início do token', cell: (t) => <span className="font-mono text-label">{`${t.prefix}…`}</span> },
    { id: 'lastUsed', header: 'Último uso', cell: (t) => formatLastUsed(t.lastUsedAt) },
    {
      id: 'status',
      header: 'Situação',
      cell: (t) =>
        t.revokedAt ? (
          <StatusPill state="bloqueada" label={`Revogado em ${t.revokedAt.slice(0, 10)}`} />
        ) : (
          <StatusPill state="concluida" label="Ativo" />
        ),
    },
    {
      id: 'actions',
      header: <span className="sr-only">Ações</span>,
      align: 'end',
      cell: (t) =>
        t.revokedAt ? null : (
          <Form method="post">
            <input type="hidden" name="intent" value="token.revoke" />
            <input type="hidden" name="id" value={t.id} />
            <Button type="submit" variant="outline" size="sm" disabled={busy} loading={revoking === t.id} aria-label={`Revogar ${t.name}`}>
              Revogar
            </Button>
          </Form>
        ),
    },
  ];
}

export default function Settings({ loaderData: d, actionData }: { loaderData: SettingsData; actionData?: SettingsActionData }) {
  const nav = useNavigation();
  const busy = nav.state !== 'idle';
  const creating = busy && nav.formData?.get('intent') === 'token.create';
  const revoking = busy && nav.formData?.get('intent') === 'token.revoke' ? nav.formData.get('id') : null;
  const created = actionData && 'created' in actionData ? actionData.created : null;
  const scopes = grantedScopes(d.connection?.scope);

  return (
    <Container size="wide" className="flex flex-col gap-[var(--space-6)] py-[var(--space-6)]" aria-busy={busy || undefined}>
      <PageHeader title="Configurações" subtitle="Acesso, conexão com o Google e tokens de API." />

      <Panel id="settings-access" title="Acesso">
        <dl>
          <Row k="Ambiente">{d.environment}</Row>
          <Row k="Autenticação">{AUTH_LABEL[d.auth]}</Row>
          <Row k="Usuário">{d.user?.mode === 'password' ? d.user.email : '—'}</Row>
          <Row k="Contas autorizadas">—</Row>
        </dl>
      </Panel>

      <Panel id="settings-google" title={`Google (Sheets e Drive) · projeto ${d.project.code ?? d.project.name}`}>
        <dl>
          <Row k="Planilha">
            {d.spreadsheetUrl ? (
              <a className="text-action underline" href={d.spreadsheetUrl} target="_blank" rel="noreferrer">
                Abrir no Google Sheets
              </a>
            ) : (
              'SPREADSHEET_ID não configurado'
            )}
          </Row>
          <Row k="Intervalo lido">{d.range}</Row>
          <Row k="Conexão">
            {d.connection
              ? `Conectada por ${d.connection.email} em ${new Date(d.connection.updatedAt).toLocaleString('pt-BR')}`
              : 'Não conectada'}
          </Row>
          <Row k="Permissões concedidas">
            <span data-testid="google-scopes">
              {`Sheets (leitura): ${scopes.sheets ? '✓ sim' : '✗ não'} · Drive (leitura e escrita): ${
                scopes.drive ? '✓ sim' : '✗ não — reconecte para liberar'
              }`}
            </span>
          </Row>
          <Row k="Modo de sincronização">
            {d.mode === 'auto' ? 'Automático ao abrir' : 'Prévia + Aplicar'} ·{' '}
            <Link className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={sheetsPath(d.project.id)}>alterar na página Planilha</Link>
          </Row>
        </dl>
        {d.auth === 'password' && d.googleConfigured && (
          // Endpoint HTTP do Worker (consentimento OAuth); link nativo, não navegação do React Router.
          <div>
            <Button href={sheetsConnectHref(d.project.id)} variant="secondary">
              {d.connection ? 'Reconectar Google (Sheets + Drive)' : 'Conectar Google (Sheets + Drive)'}
            </Button>
          </div>
        )}
      </Panel>

      <Panel id="settings-tokens" title="Tokens de API · Claude (MCP)" data-component-id="pattern-api-tokens">
        <p className="text-cta text-muted">
          Cada pessoa cria o seu token para conectar o Claude ao ABAP pelo plugin <code className="font-mono">abap</code>.
          Endereço do MCP: <code className="font-mono" data-testid="mcp-url">{d.mcpUrl}</code>
        </p>

        {actionData && 'error' in actionData && <Notice kind="error">{actionData.error}</Notice>}
        {actionData && 'ok' in actionData && <Notice kind="ok">{actionData.ok}</Notice>}
        {created && <CreatedToken token={created.token} />}

        <Form method="post" className="flex flex-wrap items-end gap-[var(--space-4)]">
          <input type="hidden" name="intent" value="token.create" />
          <Input
            id="token-name"
            name="name"
            label="Nome do token"
            hint="2–40 letras minúsculas, números e hífens."
            placeholder="joao-laptop"
            required
            pattern={TOKEN_NAME_PATTERN}
            autoComplete="off"
            className="max-w-xs"
          />
          <Field label="Permissão" className="max-w-xs">
            <Select
              name="role"
              defaultValue="write"
              options={[
                { value: 'write', label: ROLE_LABEL.write },
                { value: 'read', label: ROLE_LABEL.read },
              ]}
            />
          </Field>
          <Button type="submit" disabled={busy} loading={creating}>Criar token</Button>
        </Form>

        <div data-testid="token-list">
          <Table
            caption="Tokens de API"
            columns={columns(busy, revoking)}
            rows={d.tokens}
            rowKey={(t) => t.id}
            loading={nav.state === 'loading' && !nav.formData}
            empty={<EmptyState title="Nenhum token criado." description="Crie um token acima para conectar o Claude pelo MCP." />}
          />
        </div>
      </Panel>
    </Container>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  // `projectFrom` lança `ForbiddenError` (403); o shell pode convertê-lo em Response. Aceita os dois.
  const status = isRouteErrorResponse(error)
    ? error.status
    : typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number'
      ? error.status
      : null;
  const message =
    status === 403
      ? 'Você não tem acesso a este projeto.'
      : status === 404
        ? 'Projeto não encontrado.'
        : 'Não foi possível carregar as configurações. Tente novamente.';
  return (
    <Container size="wide" className="flex flex-col gap-[var(--space-4)] py-[var(--space-6)]">
      <PageHeader title="Configurações" />
      <ErrorState title="Não foi possível abrir as configurações" description={message} detail={status ? `HTTP ${status}` : undefined} />
    </Container>
  );
}
