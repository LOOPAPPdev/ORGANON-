import { isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router';
import { Button, ErrorState } from '@organon/ui';

export function Sts5Error() {
  const error = useRouteError();
  const { revalidate } = useRevalidator();
  const status = isRouteErrorResponse(error) ? error.status : null;
  if (status === 403) return <ErrorState title="Sem acesso à área STS5" description="Peça acesso a quem administra o ORGANON." />;
  if (status === 404)
    return (
      <div className="flex flex-col items-center gap-4">
        <ErrorState title="Não encontrado" description="Este domínio ou projeto não existe." />
        <Button href="/sts5" variant="secondary">Voltar ao STS5</Button>
      </div>
    );
  return <ErrorState title="Algo deu errado" description="A área STS5 não abriu. Tente de novo." onRetry={() => void revalidate()} />;
}
