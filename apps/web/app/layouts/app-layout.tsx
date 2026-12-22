import { NavLink, Outlet, useMatches } from 'react-router';
import { AppShell, Button, Logo, cn } from '@organon/ui';
import { NAV, type ShellHandle } from './nav';

const MAIN_ID = 'conteudo';

function Brand() {
  return (
    <a href="/" className="inline-flex shrink-0 items-center rounded-field" aria-label="ÓRGANON, início">
      <Logo variant="lockup" tone="blue" label="" className="h-8" />
    </a>
  );
}

function AreaNav() {
  return (
    <ul className="flex items-center gap-[var(--space-1)] overflow-x-auto lg:flex-col lg:items-stretch lg:overflow-visible">
      {NAV.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            reloadDocument={item.document}
            className={({ isActive }) =>
              cn(
                'flex min-h-[var(--hit-min)] items-center rounded-pill px-[var(--space-4)] text-cta font-[var(--weight-title)] whitespace-nowrap',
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
  );
}

/** Global web layout = `AppShell` from @organon/ui. Routes with `handle.chrome === 'none'` get only the skip link + main. */
export default function AppLayout() {
  const handles = useMatches().map((m) => m.handle as ShellHandle | undefined);
  const bare = handles.some((h) => h?.chrome === 'none');
  const bleed = handles.some((h) => h?.bleed === true);
  if (bare) {
    return (
      <AppShell mainId={MAIN_ID} bleed={bleed}>
        <Outlet />
      </AppShell>
    );
  }
  return (
    <AppShell
      mainId={MAIN_ID}
      bleed={bleed}
      skipLabel="Pular para o conteúdo"
      navLabel="Principal"
      header={
        <>
          <Brand />
          <div className="ml-auto">
            <Button href="/login" variant="secondary">
              Entrar
            </Button>
          </div>
        </>
      }
      nav={<AreaNav />}
    >
      <Outlet />
    </AppShell>
  );
}
