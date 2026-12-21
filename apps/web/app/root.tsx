import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import { Container, Heading, Text, ToastProvider } from '@organon/ui';
import type { Route } from './+types/root';
import './app.css';

export const meta: Route.MetaFunction = () => [
  { title: 'ORGANON' },
  { name: 'description', content: 'ORGANON — plataforma única: POLIS e ABAP.' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Outlet />
    </ToastProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = 'Erro';
  let details = 'Ocorreu um erro inesperado.';
  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? 'Página não encontrada' : `Erro ${error.status}`;
    details = error.status === 404 ? 'O endereço pedido não existe.' : error.statusText || details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
  }
  return (
    <main id="conteudo">
      <title>{`${title} · ORGANON`}</title>
      <Container className="flex flex-col gap-[var(--space-3)] py-[var(--section-y)]">
        <Heading level={1} size="h1">{title}</Heading>
        <Text>{details}</Text>
      </Container>
    </main>
  );
}
