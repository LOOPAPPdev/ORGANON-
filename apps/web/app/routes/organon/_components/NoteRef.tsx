import { a11y } from '../content/pt-BR';

export const FORM_ID = 'solicitar';

/** Chamada de nota de rodapé. */
export function NoteRef({ n }: { n: number }) {
  return (
    <a href={`#nota-${n}`} aria-label={a11y.note(n)} className="inline-flex min-h-[var(--hit-min)] min-w-[var(--hit-min)] items-center justify-center rounded-field text-label text-muted hover:text-text">
      <sup>{n}</sup>
    </a>
  );
}
