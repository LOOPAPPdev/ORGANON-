import { Link } from 'react-router';
import { NOTICE } from './data';

/** Aviso visível em todas as páginas (o Worker `clema` injetava no <body>). */
export function Notice() {
  return (
    <div role="note" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-text px-4 py-2 text-center text-cta text-bg">
      <span>{NOTICE}</span>
      <nav aria-label="Apresentação" className="flex gap-2">
        <Link to="/apresentacao" className="inline-flex min-h-[var(--hit-min)] items-center rounded-pill px-3 underline underline-offset-2">Apresentação guiada</Link>
        <Link to="/apresentacao/roteiro" className="inline-flex min-h-[var(--hit-min)] items-center rounded-pill px-3 underline underline-offset-2">Roteiro</Link>
        <Link to="/apresentacao/app" className="inline-flex min-h-[var(--hit-min)] items-center rounded-pill px-3 underline underline-offset-2">Protótipo livre</Link>
      </nav>
    </div>
  );
}
