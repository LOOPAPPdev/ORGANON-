import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import { Button, Container, Heading, Text, ToastProvider } from '@organon/ui';
import { THEME_BOOT } from './lib/theme';
import type { Route } from './+types/root';
import './app.css';
import favicon from '@organon/design-system/brand/favicon.ico';
import appIcon from '@organon/design-system/brand/organon-icon-512.png';

export const links: Route.LinksFunction = () => [
  { rel: 'icon', href: favicon, sizes: 'any' },
  { rel: 'apple-touch-icon', href: appIcon },
];

export const meta: Route.MetaFunction = () => [
  { title: 'ORGANON' },
  { name: 'description', content: 'ÓRGANON — plataforma única. Subprodutos: POLIS, ABAP e EOP.' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {/* Tema escolhido antes da pintura (sem flash). Sem escolha: o CSS segue o sistema. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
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
        <Heading level={1} size="page">{title}</Heading>
        <Text>{details}</Text>
        <div className="flex flex-wrap gap-[var(--space-3)]">
          <Button href="/hub">Ir para o Hub</Button>
          <Button href="/login" variant="secondary">Entrar</Button>
        </div>
      </Container>
    </main>
  );
}
