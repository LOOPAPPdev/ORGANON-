import { NavLink, Outlet, useMatches } from 'react-router';
import { Button, Container, cn } from '@organon/ui';
import { NAV, type ShellHandle } from './nav';

// Composed from @organon/ui primitives until the ui-builder ships `AppShell` (docs/contracts/ui-api.md).
export default function AppLayout() {
  const bare = useMatches().some((m) => (m.handle as ShellHandle | undefined)?.chrome === 'none');
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-text">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[var(--space-3)] focus:top-[var(--space-3)] focus:z-[var(--z-nav)] focus:rounded-pill focus:bg-surface focus:px-[var(--space-4)] focus:py-[var(--space-2)] focus:text-cta focus:shadow-float"
      >
        Pular para o conteúdo
      </a>
      {!bare && (
        <header className="border-b border-line bg-bg">
          <Container size="wide" className="flex min-h-[var(--nav-h)] flex-wrap items-center gap-x-[var(--space-5)] gap-y-[var(--space-2)] py-[var(--space-2)]">
            <a href="/" className="shrink-0 rounded-field text-cta font-[var(--weight-title)] text-text" aria-label="ORGANON, início">
              ORGANON
            </a>
            <nav aria-label="Principal" className="min-w-0 flex-1 overflow-x-auto">
              <ul className="flex items-center gap-[var(--space-1)]">
                {NAV.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        cn(
                          'inline-flex min-h-[var(--hit-min)] items-center rounded-pill px-[var(--space-4)] text-cta font-[var(--weight-title)] whitespace-nowrap',
                          'transition-colors duration-[var(--dur-fast)] ease-standard',
                          isActive ? 'bg-action-soft text-action' : 'text-muted hover:bg-field hover:text-text',
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <Button href="/login" variant="secondary">
              Entrar
            </Button>
          </Container>
        </header>
      )}
      <main id="conteudo" tabIndex={-1} className={cn('flex-1 focus:outline-none', !bare && 'py-[var(--space-6)]')}>
        {bare ? (
          <Outlet />
        ) : (
          <Container size="wide">
            <Outlet />
          </Container>
        )}
      </main>
    </div>
  );
}
