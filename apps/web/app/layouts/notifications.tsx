import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Bell } from 'lucide-react';
import { BottomSheet, Chip, Skeleton, formatDateTime, useToast } from '@organon/ui';
import { useShellIndex } from './shell-index';

/** Central de avisos: alertas das atividades (servidor) e avisos desta página. */
export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const { history } = useToast();
  const { index, state } = useShellIndex(open);
  const { pathname } = useLocation();
  const [seen, setSeen] = useState(0);
  const unread = history.filter((h) => h.id > seen).length;
  const last = history[0]?.id ?? 0;
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { if (open) setSeen(last); }, [open, last]);
  const alerts = index.activities.filter((a) => a.flag);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="relative inline-flex size-[var(--hit-min)] shrink-0 items-center justify-center rounded-pill text-muted hover:bg-field hover:text-text"
      >
        <Bell aria-hidden className="size-5" />
        <span className="sr-only">{unread > 0 ? `Avisos, ${unread} novos` : 'Avisos'}</span>
        {unread > 0 && <span aria-hidden className="absolute right-2 top-2 size-2 rounded-pill bg-action" />}
      </button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Avisos" closeLabel="Fechar">
        <div className="flex flex-col gap-[var(--space-6)]">
          <section aria-labelledby="avisos-atividades" className="flex flex-col gap-[var(--space-2)]">
            <h3 id="avisos-atividades" className="text-cta font-[var(--weight-heading)] text-text">Alertas das atividades</h3>
            {state === 'loading' ? <Skeleton /> : state === 'error' ? (
              <p role="alert" className="text-cta text-muted">Não foi possível ler os alertas. Feche e abra este painel para tentar de novo.</p>
            ) : alerts.length === 0 ? (
              <p className="text-cta text-muted">Nenhuma atividade com alerta.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {alerts.map((a) => (
                  <li key={`${a.projectId}-${a.id}`}>
                    <Link to={`/projects/${encodeURIComponent(a.projectId)}/activities/${a.id}`} className="flex min-h-[var(--hit-min)] items-center gap-[var(--space-3)] py-[var(--space-2)]">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body text-text">{`${a.id} · ${a.title}`}</span>
                        <span className="block truncate text-label text-muted">{a.project}</span>
                      </span>
                      <Chip tone="field">{a.flag}</Chip>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="avisos-pagina" className="flex flex-col gap-[var(--space-2)]">
            <h3 id="avisos-pagina" className="text-cta font-[var(--weight-heading)] text-text">Nesta visita</h3>
            {history.length === 0 ? <p className="text-cta text-muted">Nenhum aviso ainda.</p> : (
              <ul className="flex flex-col divide-y divide-line">
                {history.map((h) => (
                  <li key={h.id} className="py-[var(--space-2)] text-body text-text">
                    {h.message}
                    <span className="block text-label text-muted">{formatDateTime(h.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </BottomSheet>
    </>
  );
}
