import { useEffect } from 'react';
import { NavLink, Outlet, useLoaderData, useLocation, type LoaderFunctionArgs } from 'react-router';
import { cn } from '@organon/ui';
import { LAST_SECTION_KEY } from './lib/last-section';
import { ProjectRouteError } from './components/feedback';
import { mayDo, requireProject } from './lib/access.server';
import { projectPath } from './lib/labels';

/** Layout de um projeto: identidade + navegação por seção. Acesso validado aqui e em cada loader filho. */
export async function loader({ context, params }: LoaderFunctionArgs) {
  const p = await requireProject(context, params.projectId);
  return { project: { id: p.id, code: p.code, name: p.name }, staff: mayDo(context, 'activity.read', p.id) };
}

const SECTIONS = [
  { to: '', label: 'Visão geral', end: true, staffOnly: true },
  { to: 'activities', label: 'Atividades', staffOnly: true },
  { to: 'evidence', label: 'Evidências', staffOnly: true },
  { to: 'sheets', label: 'Planilha', staffOnly: true },
  { to: 'docs', label: 'Docs', staffOnly: true },
  { to: 'diagnostico', label: 'Diagnóstico', staffOnly: true },
  { to: 'models', label: 'Modelos', staffOnly: true },
  { to: 'runs', label: 'Execuções', staffOnly: true },
  { to: 'studio', label: 'Studio', staffOnly: false },
] as const;

export default function ProjectLayout() {
  const { project, staff } = useLoaderData<typeof loader>();
  const { pathname } = useLocation();
  // Lembra a última seção: a lista de projetos volta para ela.
  useEffect(() => {
    const section = pathname.split('/')[3] ?? '';
    if (!staff || !SECTIONS.some((s) => s.to === section)) return;
    try { localStorage.setItem(LAST_SECTION_KEY, JSON.stringify(section)); } catch { /* modo privado */ }
  }, [pathname, staff]);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="text-label text-muted">
          <NavLink to="/projects" className="inline-flex min-h-[var(--hit-min)] items-center underline">Projetos</NavLink> · <span className="font-mono">{project.code ?? project.id}</span>
        </p>
        <nav aria-label={`Seções do projeto ${project.name}`} className="-mx-1 overflow-x-auto">
          <ul className="flex gap-1 px-1">
            {SECTIONS.filter((s) => staff || !s.staffOnly).map((s) => (
              <li key={s.label} className="shrink-0">
                <NavLink
                  to={projectPath(project.id, s.to)}
                  end={'end' in s ? s.end : false}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex h-[var(--control-h-sm)] min-w-[var(--hit-min)] items-center rounded-pill px-4 text-cta font-[var(--weight-title)] whitespace-nowrap',
                      isActive ? 'bg-action-soft text-action' : 'text-text hover:bg-field',
                    )
                  }
                >
                  {s.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <Outlet />
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
