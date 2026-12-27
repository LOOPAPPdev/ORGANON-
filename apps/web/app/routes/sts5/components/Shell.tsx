import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { cn, PageHeader } from '@organon/ui';
import { STS5_DOMAINS } from '../domains';
import { isoMinute, projectLabel } from '../../projects/lib/labels';

export const studyHref = (projectId: string, slug = '') => `/sts5${slug && `/${slug}`}?projeto=${encodeURIComponent(projectId)}`;

const tab = ({ isActive }: { isActive: boolean }) =>
  cn('inline-flex h-[var(--control-h-sm)] min-w-[var(--hit-min)] items-center rounded-pill px-4 text-cta font-[var(--weight-title)] whitespace-nowrap', isActive ? 'bg-action-soft text-action' : 'text-text hover:bg-field');

/** Cabeçalho comum: projeto, seis domínios e a última gravação. O projeto segue em todos os links. */
export function StudyShell({ project, saved, title, subtitle, actions, children }: {
  project: { id: string; code: string | null; name: string };
  saved: { at: string; by: string } | null;
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-8" data-component-id="sts5-study">
      <div className="flex flex-col gap-3">
        <p className="text-label text-muted">
          <Link to="/sts5" className="inline-flex min-h-[var(--hit-min)] items-center underline">Trocar de projeto</Link> · {projectLabel(project)}
        </p>
        <nav aria-label="Domínios STS5" className="-mx-1 overflow-x-auto">
          <ul className="flex gap-1 px-1">
            <li className="shrink-0"><NavLink to={studyHref(project.id)} end className={tab}>Visão geral</NavLink></li>
            {STS5_DOMAINS.map((d) => <li key={d.id} className="shrink-0"><NavLink to={studyHref(project.id, d.slug)} className={tab}>{d.title}</NavLink></li>)}
          </ul>
        </nav>
      </div>
      <PageHeader title={title} subtitle={subtitle} actions={actions} />
      {children}
      <p className="text-label text-muted" data-testid="saved">{saved ? `Última gravação: ${isoMinute(saved.at)} por ${saved.by}.` : 'Nada gravado ainda.'}</p>
    </div>
  );
}
