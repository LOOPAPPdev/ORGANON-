import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, FileText, GripVertical, Upload, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { Button } from '../primitives/Button';

export interface FilterChip { id: string; label: string }

/** Filtros ativos: chips removíveis, "Limpar todos" e contagem anunciada. */
export function FilterBar({ filters, onRemove, onClear, count, noun = ['resultado', 'resultados'], children }: {
  filters: readonly FilterChip[]; onRemove: (id: string) => void; onClear: () => void; count: number; noun?: readonly [string, string]; children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-[var(--space-2)]">
      {filters.map((f) => (
        <button key={f.id} type="button" onClick={() => onRemove(f.id)} aria-label={`Remover filtro ${f.label}`} className="inline-flex min-h-[var(--control-h-sm)] items-center gap-[var(--space-2)] rounded-pill bg-action-soft px-[var(--space-3)] text-label font-[var(--weight-title)] text-action">
          {f.label}<X aria-hidden className="size-4" />
        </button>
      ))}
      {filters.length > 0 && <Button variant="ghost" size="sm" onClick={onClear}>Limpar todos</Button>}
      {children}
      <p role="status" className="ml-auto text-label text-muted tabular">{`${new Intl.NumberFormat('pt-BR').format(count)} ${count === 1 ? noun[0] : noun[1]}`}</p>
    </div>
  );
}

/** Barra de ações em lote: aparece com ≥ 1 item. Ação destrutiva deve abrir `ConfirmDialog`. */
export function BulkActionBar({ count, onClear, children }: { count: number; onClear: () => void; children: ReactNode }) {
  return (
    <div role="region" aria-label="Ações em lote" hidden={count === 0} className="sticky bottom-[calc(var(--spacing)*20+env(safe-area-inset-bottom))] md:bottom-[var(--space-4)] z-[var(--z-nav)] rounded-panel border border-line bg-surface p-[var(--space-3)] shadow-float">
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <p role="status" className="text-cta font-[var(--weight-title)] text-text">{count === 1 ? '1 item selecionado' : `${count} itens selecionados`}</p>
        <Button variant="ghost" size="sm" onClick={onClear}>Limpar seleção</Button>
        <div className="ml-auto flex flex-wrap gap-[var(--space-2)]">{children}</div>
      </div>
    </div>
  );
}

export interface ReorderItem { id: string; label: string }

/** Reordenar por arraste ou pelos botões "Mover para cima/baixo" (alternativa obrigatória, WCAG 2.5.7). */
export function ReorderList({ items, onChange, label }: { items: readonly ReorderItem[]; onChange: (items: ReorderItem[]) => void; label: string }) {
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const move = (from: number, to: number) => {
    const it = items[from];
    if (!it || to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
    setMsg(`${it.label}: posição ${to + 1} de ${items.length}`);
  };
  const btn = 'inline-flex size-[var(--hit-min)] items-center justify-center rounded-pill text-muted hover:bg-field hover:text-text disabled:opacity-40';
  return (
    <>
      <ol aria-label={label} className="flex flex-col gap-[var(--space-2)]">
        {items.map((it, i) => (
          <li
            key={it.id}
            draggable
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => { e.preventDefault(); setOver(i); }}
            onDrop={(e) => { e.preventDefault(); if (drag !== null) move(drag, i); setDrag(null); setOver(null); }}
            onDragEnd={() => { setDrag(null); setOver(null); }}
            className={cn('flex items-center gap-[var(--space-2)] rounded-field border bg-surface px-[var(--space-3)]', over === i && drag !== i ? 'border-action' : 'border-line', drag === i && 'opacity-50')}
          >
            <GripVertical aria-hidden className="size-4 cursor-grab text-muted" />
            <span className="min-w-0 flex-1 truncate text-body text-text">{it.label}</span>
            <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Mover ${it.label} para cima`}><ArrowUp aria-hidden className="size-4" /></button>
            <button type="button" className={btn} disabled={i === items.length - 1} onClick={() => move(i, i + 1)} aria-label={`Mover ${it.label} para baixo`}><ArrowDown aria-hidden className="size-4" /></button>
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">{msg}</p>
    </>
  );
}

export interface UploadItem { id: string; name: string; /** 0–100 */ progress?: number; error?: string; /** Com o arquivo, imagens ganham miniatura. */ file?: File }

function Thumb({ file }: { file?: File }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!file?.type.startsWith('image/')) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return url ? <img src={url} alt="" className="size-10 rounded-tag object-cover" /> : <FileText aria-hidden className="size-4 text-muted" />;
}

const mb = (b: number) => `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(b / 1048576)} MB`;

/** Zona de arquivos: arraste ou botão; valida tipo e tamanho antes de entregar; progresso e cancelamento por arquivo. */
export function FileDrop({ label, accept, maxBytes, multiple = true, onFiles, items = [], onCancel }: {
  label: string; /** Extensões: `['.pdf', '.png']`. */ accept: readonly string[]; maxBytes: number; multiple?: boolean; onFiles: (files: File[]) => void; items?: readonly UploadItem[]; onCancel?: (id: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const hint = useId();
  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []).slice(0, multiple ? undefined : 1);
    const bad: string[] = [];
    const ok = files.filter((f) => {
      if (!accept.some((x) => f.name.toLowerCase().endsWith(x.toLowerCase()))) { bad.push(`${f.name}: formato não aceito. Use ${accept.join(', ')}.`); return false; }
      if (f.size > maxBytes) { bad.push(`${f.name}: ${mb(f.size)}. O limite é ${mb(maxBytes)}.`); return false; }
      return true;
    });
    setErrors(bad);
    if (ok.length) onFiles(ok);
  };
  return (
    <div className="flex flex-col gap-[var(--space-3)]">
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
        className={cn('flex flex-col items-center gap-[var(--space-2)] rounded-panel border border-dashed p-[var(--space-6)] text-center', over ? 'border-action bg-action-soft' : 'border-line-strong')}
      >
        <Upload aria-hidden className="size-6 text-muted" />
        <Button variant="secondary" aria-describedby={hint} onClick={() => input.current?.click()}>{label}</Button>
        <p id={hint} className="text-label text-muted">{`Ou arraste para cá. ${accept.join(', ')}, até ${mb(maxBytes)}.`}</p>
        <input ref={input} type="file" hidden aria-label={label} accept={accept.join(',')} multiple={multiple} onChange={(e) => { take(e.target.files); e.target.value = ''; }} data-testid="file-input" />
      </div>
      {errors.length > 0 && <div role="alert"><ul className="text-cta text-danger">{errors.map((e) => <li key={e}>{e}</li>)}</ul></div>}
      {items.length > 0 && (
        <ul className="flex flex-col gap-[var(--space-2)]">
          {items.map((f) => (
            <li key={f.id} className="flex items-center gap-[var(--space-3)] rounded-field border border-line px-[var(--space-3)]">
              <Thumb file={f.file} />
              <span className="min-w-0 flex-1 truncate text-body text-text">{f.name}</span>
              {f.error ? <span className="text-label text-danger">{f.error}</span> : f.progress !== undefined && <progress aria-label={`Envio de ${f.name}`} max={100} value={f.progress} className="w-24 accent-action" />}
              {onCancel && <button type="button" onClick={() => onCancel(f.id)} aria-label={`Cancelar ${f.name}`} className="inline-flex size-[var(--hit-min)] items-center justify-center rounded-pill hover:bg-field"><X aria-hidden className="size-4" /></button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
