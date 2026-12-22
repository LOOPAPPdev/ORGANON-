import { useState } from 'react';
import { isRouteErrorResponse, redirect, useRouteError } from 'react-router';
import { Button, Card, Container, ErrorState, Heading, Input, StatusPill, Text } from '@organon/ui';
import type { AppConfig, AppUser } from '@organon/auth';
import { safeReturnTo } from './return-to';

/**
 * A-R02 — `/login`, refeita sobre `@organon/ui` a partir de ABAP `app/routes/login.tsx` (repositório legado).
 * Comportamento preservado: mesmos modos (`public`, `password`, `dev-bypass`, `misconfigured`),
 * mesmos códigos de erro e o formulário continua postando para o Worker em `POST /auth/password/login`
 * (form urlencoded, campos `username` opcional, `password` e `returnTo`). Nenhuma senha passa pelo loader.
 */

export const LOGIN_ERRORS: Record<string, string> = {
  not_configured:
    'O login ainda não está configurado no servidor. Defina ABAP_ACCESS_PASSWORD e SESSION_SECRET no Worker.',
  invalid_credentials: 'Usuário ou senha incorretos. Verifique e tente novamente.',
  state: 'A tentativa de login expirou ou foi alterada. Tente de novo.',
};
export const GENERIC_LOGIN_ERROR = 'Não foi possível entrar. Tente novamente.';

/** Endpoint HTTP do Worker (inalterado em relação ao ABAP). */
export const PASSWORD_LOGIN_ACTION = '/auth/password/login';
/** Destino do link do modo de desenvolvimento (A-R03 → `/abap/dashboard`). */
export const DEV_DASHBOARD_HREF = '/abap/dashboard';

export interface LoginData {
  auth: AppConfig['auth'];
  missing: string[];
  error: string | null;
  loggedOut: boolean;
  returnTo: string;
  /** True when the server asks for a login user (ABAP_ACCESS_USER). The value never reaches the browser. */
  askUser: boolean;
}

interface LoginContext {
  cfg: Pick<AppConfig, 'auth'> & { missing?: string[]; accessUser?: string };
  user: AppUser | null;
}

export function meta() {
  return [{ title: 'Entrar · ORGANON' }];
}

export function loader({ context, request }: { context: LoginContext; request: Request }): LoginData {
  const url = new URL(request.url);
  const returnTo = safeReturnTo(url.searchParams.get('returnTo'));
  const raw = url.searchParams.get('error');
  // Mesmo ajuste do ABAP: `not_configured` é ignorado quando o login por senha já está configurado.
  const code = raw === 'not_configured' && context.cfg.auth === 'password' ? '' : (raw ?? '');
  if (context.cfg.auth === 'public') throw redirect(returnTo);
  if (context.user && !code) throw redirect(returnTo);
  return {
    auth: context.cfg.auth,
    missing: context.cfg.auth === 'misconfigured' ? (context.cfg.missing ?? []) : [],
    error: LOGIN_ERRORS[code] ?? (code ? GENERIC_LOGIN_ERROR : null),
    loggedOut: url.searchParams.has('loggedOut'),
    returnTo,
    askUser: context.cfg.auth === 'password' && !!context.cfg.accessUser,
  };
}

function ErrorNotice({ message, missing }: { message: string; missing: string[] }) {
  return (
    <div role="alert" className="flex flex-col gap-2 rounded-field border border-line bg-field p-4">
      <StatusPill state="erro" label="Erro" />
      <Text tone="default" variant="body-sm">{message}</Text>
      {missing.length > 0 && (
        <Text variant="caption">{`Configuração ausente: ${missing.join(', ')}`}</Text>
      )}
    </div>
  );
}

export default function Login({ loaderData: d }: { loaderData: LoginData }) {
  const [submitting, setSubmitting] = useState(false);
  return (
    <Container size="narrow" className="py-[var(--space-16)]">
      <Card
        tone="outline"
        radius="lg"
        className="mx-auto flex max-w-md flex-col gap-[var(--space-6)] p-[var(--space-8)]"
        data-component-id="login-panel"
      >
        <section aria-labelledby="login-h" className="flex flex-col gap-[var(--space-6)]">
          <div className="flex flex-col gap-2">
            <Heading id="login-h" level={1} size="page">Entrar</Heading>
            <Text variant="body-sm">
              {d.auth === 'password' ? 'Acesso protegido por senha.' : 'Acesso restrito às contas autorizadas.'}
            </Text>
          </div>

          {d.loggedOut && (
            <p role="status" className="text-cta text-text">Você saiu do sistema.</p>
          )}

          {d.error && <ErrorNotice message={d.error} missing={d.missing} />}

          {d.auth === 'password' && (
            // Formulário nativo: o POST vai para o Worker (não é uma action do React Router).
            <form
              method="post"
              action={PASSWORD_LOGIN_ACTION}
              className="flex flex-col gap-[var(--space-4)]"
              onSubmit={() => setSubmitting(true)}
              aria-busy={submitting || undefined}
            >
              <input type="hidden" name="returnTo" value={d.returnTo} />
              {d.askUser && (
                <Input
                  id="access-user"
                  label="Usuário"
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                />
              )}
              <Input
                id="access-password"
                label="Senha de acesso"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
              <Button type="submit" fullWidth loading={submitting}>
                Entrar
              </Button>
            </form>
          )}

          {d.auth === 'dev-bypass' && (
            <div className="flex flex-col gap-3">
              <Text variant="body-sm" tone="default">Modo de desenvolvimento sem autenticação.</Text>
              <Button href={DEV_DASHBOARD_HREF} variant="secondary">Abrir o dashboard</Button>
            </div>
          )}
        </section>
      </Card>
    </Container>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const detail = isRouteErrorResponse(error) ? `HTTP ${error.status}` : undefined;
  return (
    <Container size="narrow" className="py-[var(--space-16)]">
      <ErrorState title="Não foi possível abrir a tela de login" description="Tente novamente em instantes." detail={detail} />
    </Container>
  );
}
