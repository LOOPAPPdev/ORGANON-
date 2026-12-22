import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Search } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFocusTrap } from '../lib/focus-trap';
import { useStoredState } from '../lib/state';

export interface Command {
  id: string;
  label: string;
  /** Texto à direita (área, atalho). */
  hint?: string;
  keywords?: string;
  icon?: ReactNode;
  onSelect: () => void;
}

const DEBOUNCE_MS = 250;
const MAX_RECENT = 5;
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Destaca o termo encontrado (sem acento e sem caixa). */
function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? fold(text).indexOf(fold(q)) : -1;
  if (i < 0 || fold(text).length !== text.length) return <>{text}</>;
  return <>{text.slice(0, i)}<mark className="bg-action-soft text-action">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

/** Paleta de comandos (⌘/Ctrl + K): combobox + listbox; ↑/↓, Home/End, Enter; Esc fecha. Sem busca, mostra os recentes primeiro. */
export function CommandPalette({ open, onOpenChange, commands, label = 'Buscar e navegar', placeholder = 'Buscar área, projeto ou atividade', storageKey = 'organon-command-recent' }: {
  open: boolean; onOpenChange: (open: boolean) => void; commands: readonly Command[]; label?: string; placeholder?: string; storageKey?: string;
}) {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const [recent, setRecent] = useStoredState<string[]>(storageKey, []);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const close = () => onOpenChange(false);
  useFocusTrap(ref, open, close);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); onOpenChange(!open); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);
  useEffect(() => { if (open) { setText(''); setQ(''); setAt(0); } }, [open]);
  useEffect(() => {
    const id = setTimeout(() => { setQ(text.trim()); setAt(0); }, text ? DEBOUNCE_MS : 0);
    return () => clearTimeout(id);
  }, [text]);

  const found = useMemo(() => {
    if (q) return commands.filter((c) => fold(`${c.label} ${c.hint ?? ''} ${c.keywords ?? ''}`).includes(fold(q)));
    const rank = (c: Command) => { const i = recent.indexOf(c.id); return i < 0 ? MAX_RECENT : i; };
    return [...commands].sort((a, b) => rank(a) - rank(b));
  }, [q, commands, recent]);

  if (!open) return null;
  const run = (c: Command | undefined) => {
    if (!c) return;
    setRecent([c.id, ...recent.filter((x) => x !== c.id)].slice(0, MAX_RECENT));
    close();
    c.onSelect();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = found.length - 1;
    const next = e.key === 'ArrowDown' ? (at >= last ? 0 : at + 1) : e.key === 'ArrowUp' ? (at <= 0 ? last : at - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
    if (next !== null) { e.preventDefault(); setAt(next); document.getElementById(`${listId}-${next}`)?.scrollIntoView?.({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); run(found[at]); }
  };
  return createPortal(
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-start justify-center px-[var(--gutter)] pt-[max(12dvh,env(safe-area-inset-top))]">
      <div aria-hidden onClick={close} className="absolute inset-0 bg-[var(--color-overlay)] backdrop-blur-[var(--shell-backdrop-blur)]" />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className="relative flex max-h-[60dvh] w-full max-w-xl flex-col overflow-hidden rounded-media bg-surface shadow-overlay animate-[shell-fade_var(--dur-overlay)_var(--ease-overlay)]">
        <div className="flex items-center gap-[var(--space-3)] border-b border-line px-[var(--space-4)]">
          <Search aria-hidden className="size-5 shrink-0 text-muted" />
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={found.length ? `${listId}-${at}` : undefined}
            aria-autocomplete="list"
            aria-label={label}
            placeholder={placeholder}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            className="h-[var(--space-12)] w-full bg-transparent text-body text-text outline-none placeholder:text-muted"
          />
        </div>
        <ul id={listId} role="listbox" aria-label="Resultados" className="min-h-0 overflow-y-auto p-[var(--space-2)]">
          {found.map((c, i) => (
            <li
              key={c.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === at}
              onPointerMove={() => setAt(i)}
              onClick={() => run(c)}
              className={cn('flex min-h-[var(--hit-min)] cursor-pointer items-center gap-[var(--space-3)] rounded-item px-[var(--space-3)] text-body text-text', i === at && 'bg-field')}
            >
              {c.icon && <span aria-hidden className="shrink-0 text-muted">{c.icon}</span>}
              <span className="min-w-0 flex-1 truncate"><Mark text={c.label} q={q} /></span>
              {c.hint && <span className="shrink-0 text-label text-muted">{c.hint}</span>}
            </li>
          ))}
        </ul>
        <p role="status" className={cn('px-[var(--space-4)] pb-[var(--space-4)] text-cta text-muted', found.length > 0 && 'sr-only')}>
          {found.length === 0 ? `Nada encontrado para “${q}”. Tente o nome de uma área, projeto ou atividade.` : `${found.length} resultados`}
        </p>
      </div>
    </div>,
    document.body,
  );
}
