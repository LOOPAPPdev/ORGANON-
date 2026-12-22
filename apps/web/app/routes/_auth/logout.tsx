import { useState } from 'react';
import { redirect } from 'react-router';
import { Button, Card, Container, Heading, Text } from '@organon/ui';
import { clearDrafts } from '../../lib/drafts';
import type { AppUser } from '@organon/auth';

/**
 * `/logout` (contrato de rotas, área `_auth`). O ABAP não tinha página: a saída é o
 * `POST /auth/logout` do Worker, que limpa o cookie de sessão e redireciona para `/login?loggedOut=1`.
 * Esta página só confirma a saída com um formulário nativo para esse mesmo endpoint.
 */
export const LOGOUT_ACTION = '/auth/logout';

export function meta() {
  return [{ title: 'Sair · ORGANON' }];
}

export function loader({ context }: { context: { user: AppUser | null } }) {
  // Sem sessão interativa não há o que encerrar.
  if (!context.user || (context.user.mode !== 'password' && context.user.mode !== 'dev' && context.user.mode !== 'public')) {
    throw redirect('/login');
  }
  return { email: context.user.mode === 'password' ? context.user.email : null };
}

export default function Logout({ loaderData }: { loaderData: { email: string | null } }) {
  const [submitting, setSubmitting] = useState(false);
  return (
    <Container size="narrow" className="py-[var(--space-16)]">
      <Card tone="outline" className="mx-auto flex max-w-md flex-col gap-[var(--space-6)] p-[var(--space-8)]">
        <section aria-labelledby="logout-h" className="flex flex-col gap-[var(--space-6)]">
          <Heading id="logout-h" level={1} size="page">Sair</Heading>
          <Text variant="body-sm">
            {loaderData.email ? `Encerrar a sessão de ${loaderData.email}?` : 'Encerrar a sessão atual?'}
          </Text>
          <form method="post" action={LOGOUT_ACTION} onSubmit={() => { clearDrafts(); setSubmitting(true); }}>
            <Button type="submit" fullWidth loading={submitting}>Sair</Button>
          </form>
        </section>
      </Card>
    </Container>
  );
}
