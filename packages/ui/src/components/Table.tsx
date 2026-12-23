import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useStoredState } from '../lib/state';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/cn';
import { useOverflowX } from '../lib/use-overflow';
import { Skeleton } from '../primitives/Skeleton';

export type SortDir = 'asc' | 'desc';
export interface TableSort { id: string; dir: SortDir }

export interface TableColumn<T> {
  id: string;
  header: ReactNode;
  /** Conteúdo da célula. Padrão: `String(sortValue(row))`. */
  cell?: (row: T, index: number) => ReactNode;
  /** Valor para ordenar (e célula padrão). Coluna só é ordenável se tiver `sortValue`. */
  sortValue?: (row: T) => string | number;
  align?: 'start' | 'center' | 'end';
  /** Classes de largura (utilitárias da escala, ex.: `w-1/4`). */
  className?: string;
  /** Primeira coluna vira cabeçalho de linha (`<th scope="row">`). */
  rowHeader?: boolean;
}

export interface TableProps<T> {
  columns: readonly TableColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T, index: number) => string;
  /** Legenda acessível (obrigatória). */
  caption: string;
  hideCaption?: boolean;
  /** Ordenação controlada; sem `onSortChange` a tabela ordena sozinha. */
  sort?: TableSort | null;
  defaultSort?: TableSort | null;
  onSortChange?: (sort: TableSort | null) => void;
  onRowClick?: (row: T) => void;
  /** Linha selecionada (aria-selected). */
  selectedKey?: string | null;
  loading?: boolean;
  /** Exibido quando `rows` está vazio (use `EmptyState`). */
  empty?: ReactNode;
  /** Padrão: herda `data-density` do app. */
  density?: 'comfortable' | 'compact';
  /** Seleção múltipla: mostra a coluna de caixas (mestre com estado misto). Use com `BulkActionBar`. */
  selection?: { keys: ReadonlySet<string>; onChange: (keys: Set<string>) => void; rowLabel: (row: T) => string };
  /** Linhas por página. Sem valor, mostra tudo. Decisão: paginação em vez de virtualização (Ctrl+F e leitor de tela seguem funcionando). */
  pageSize?: number;
  /** Colunas redimensionáveis: arraste ou ←/→ no divisor do cabeçalho. */
  resizable?: boolean;
  /** Lembra ordenação e larguras neste navegador. */
  storageKey?: string;
  className?: string;
}

interface StoredView { sort?: TableSort | null; widths?: Record<string, number> }
const MIN_COL = 64;
const STEP_COL = 16;

const ALIGN = { start: 'text-left', center: 'text-center', end: 'text-right' } as const;
const PAGER = 'inline-flex size-[var(--hit-min)] items-center justify-center rounded-pill text-text hover:bg-field disabled:opacity-40';
const SORT_LABEL: Record<SortDir, string> = { asc: 'crescente', desc: 'decrescente' };

/**
 * Tabela de dados (atividades, histórico, tokens). Contêiner único com raio de painel e divisórias hairline.
 * Ordenação por botão no cabeçalho com `aria-sort` + ícone + texto (nunca só cor).
 * Quando rola para o lado, o contêiner recebe foco e nome: as setas do teclado rolam a tabela.
 */
export function Table<T>({
  columns, rows, rowKey, caption, hideCaption = true, sort, defaultSort = null, onSortChange,
  onRowClick, selectedKey, loading, empty, density, selection, pageSize, resizable, storageKey, className,
}: TableProps<T>) {
  const [view, setView] = useStoredState<StoredView>(storageKey ? `organon-table-${storageKey}` : null, {});
  const inner = view.sort === undefined ? defaultSort : view.sort;
  const current = sort !== undefined ? sort : inner;
  const setSort = (s: TableSort | null) => { if (sort === undefined) setView({ ...view, sort: s }); onSortChange?.(s); setPage(0); };
  const [page, setPage] = useState(0);
  const [scroller, scrolls] = useOverflowX<HTMLDivElement>();
  const heads = useRef(new Map<string, HTMLTableCellElement>());
  const widthOf = (id: string) => view.widths?.[id] ?? Math.round(heads.current.get(id)?.getBoundingClientRect().width ?? MIN_COL);
  const setWidth = (id: string, w: number) => setView({ ...view, widths: { ...view.widths, [id]: Math.max(MIN_COL, Math.round(w)) } });
  const startResize = (id: string, e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    const el = e.currentTarget;
    const x = e.clientX;
    const w = widthOf(id);
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => setWidth(id, w + ev.clientX - x);
    const end = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  };

  const sorted = useMemo(() => {
    const col = current ? columns.find((c) => c.id === current.id) : undefined;
    if (!current || !col?.sortValue || onSortChange) return rows;
    const get = col.sortValue;
    const k = current.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = get(a);
      const vb = get(b);
      return (typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'pt-BR')) * k;
    });
  }, [rows, columns, current, onSortChange]);

  const cycle = (id: string) => {
    if (current?.id !== id) return setSort({ id, dir: 'asc' });
    setSort(current.dir === 'asc' ? { id, dir: 'desc' } : null);
  };
  const pages = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const at = Math.min(page, pages - 1);
  const visible = pageSize ? sorted.slice(at * pageSize, (at + 1) * pageSize) : sorted;
  const cellPad = 'h-[var(--density-row-h)] px-[var(--space-4)] py-[var(--space-1)]';
  const allKeys = sorted.map(rowKey);
  const picked = selection ? allKeys.filter((k) => selection.keys.has(k)).length : 0;
  const toggle = (keys: readonly string[], on: boolean) => {
    if (!selection) return;
    const next = new Set(selection.keys);
    for (const k of keys) { if (on) next.add(k); else next.delete(k); }
    selection.onChange(next);
  };
  const span = columns.length + (selection ? 1 : 0);
  const check = (label: string, checked: boolean, mixed: boolean, onChange: (on: boolean) => void) => (
    <label className="flex size-[var(--hit-min)] cursor-pointer items-center justify-center">
      <span className="sr-only">{label}</span>
      <input type="checkbox" checked={checked} ref={(el) => { if (el) el.indeterminate = mixed; }} onChange={(e) => onChange(e.target.checked)} onClick={(e) => e.stopPropagation()} className="size-5" />
    </label>
  );

  return (
    <div className="flex flex-col gap-[var(--space-3)]">
    <div ref={scroller} {...(scrolls && { role: 'region', 'aria-label': caption, tabIndex: 0 })} data-density={density} className={cn('relative w-full overflow-x-auto rounded-panel ring-1 ring-line', className)}>
      <table className="w-full border-collapse text-body" aria-busy={loading || undefined}>
        <caption className={cn('text-left text-label text-muted', hideCaption ? 'sr-only' : 'px-4 py-2')}>{caption}</caption>
        <thead className="sticky top-0 z-[1] bg-bg-subtle">
          <tr>
            {selection && (
              <th scope="col" className="w-[var(--hit-min)] border-b border-line">
                {check('Selecionar todas as linhas', allKeys.length > 0 && picked === allKeys.length, picked > 0 && picked < allKeys.length, (on) => toggle(allKeys, on))}
              </th>
            )}
            {columns.map((c) => {
              const active = current?.id === c.id ? current.dir : undefined;
              const ariaSort = active === 'asc' ? 'ascending' : active === 'desc' ? 'descending' : c.sortValue ? 'none' : undefined;
              return (
                <th
                  key={c.id}
                  scope="col"
                  aria-sort={ariaSort}
                  ref={(el) => { if (el) heads.current.set(c.id, el); else heads.current.delete(c.id); }}
                  style={view.widths?.[c.id] ? { width: view.widths[c.id], minWidth: view.widths[c.id], maxWidth: view.widths[c.id] } : undefined}
                  className={cn('relative whitespace-nowrap', view.widths?.[c.id] && 'overflow-hidden', 'border-b border-line text-caption font-[var(--weight-title)] text-muted', ALIGN[c.align ?? 'start'], cellPad, c.className)}
                >
                  {c.sortValue ? (
                    <button
                      type="button"
                      onClick={() => cycle(c.id)}
                      className={cn(
                        'inline-flex min-h-[var(--hit-min)] items-center gap-1 whitespace-nowrap rounded-pill hover:text-text',
                        active && 'text-action',
                        c.align === 'end' && 'flex-row-reverse',
                      )}
                    >
                      <span>{c.header}</span>
                      <span aria-hidden>
                        {active === 'asc' ? <ArrowUp className="size-3.5" /> : active === 'desc' ? <ArrowDown className="size-3.5" /> : <ArrowUpDown className="size-3.5" />}
                      </span>
                      {active && <span className="sr-only">{`, ordenado ${SORT_LABEL[active]}`}</span>}
                    </button>
                  ) : c.header}
                  {resizable && (
                    <span
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={`Largura da coluna ${typeof c.header === 'string' ? c.header : c.id}`}
                      aria-valuemin={MIN_COL}
                      aria-valuenow={view.widths?.[c.id] ?? MIN_COL}
                      aria-valuetext={view.widths?.[c.id] ? undefined : 'automática'}
                      tabIndex={0}
                      onPointerDown={(e) => startResize(c.id, e)}
                      onKeyDown={(e) => {
                        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                        e.preventDefault();
                        setWidth(c.id, widthOf(c.id) + (e.key === 'ArrowRight' ? STEP_COL : -STEP_COL));
                      }}
                      data-print="hide"
                      className="absolute inset-y-0 right-0 flex w-3 cursor-col-resize touch-none justify-end py-[var(--space-3)] after:block after:w-px after:bg-line-strong hover:after:bg-action"
                    />
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            [0, 1, 2].map((i) => (
              <tr key={`sk-${i}`}>
                {selection && <td className="border-b border-line" />}
                {columns.map((c) => <td key={c.id} className={cn('border-b border-line', cellPad)}><Skeleton className="w-3/4" /></td>)}
              </tr>
            ))
          ) : sorted.length === 0 ? (
            <tr>
              <td colSpan={span} className="p-6 text-center text-cta text-muted">{empty ?? 'Sem dados'}</td>
            </tr>
          ) : (
            visible.map((row, ri) => {
              const key = rowKey(row, ri);
              const selected = selectedKey === key;
              return (
                <tr
                  key={key}
                  aria-selected={selectedKey !== undefined ? selected : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'transition-colors duration-[var(--dur-fast)] [&:last-child>*]:border-b-0',
                    onRowClick && 'cursor-pointer hover:bg-field',
                    selected && 'bg-action-soft',
                  )}
                >
                  {selection && (
                    <td className="border-b border-line">{check(`Selecionar ${selection.rowLabel(row)}`, selection.keys.has(key), false, (on) => toggle([key], on))}</td>
                  )}
                  {columns.map((c) => {
                    const content = c.cell ? c.cell(row, ri) : c.sortValue ? String(c.sortValue(row)) : null;
                    const cls = cn('border-b border-line text-text', ALIGN[c.align ?? 'start'], cellPad, c.align === 'end' && 'tabular', c.className);
                    return c.rowHeader ? (
                      <th key={c.id} scope="row" className={cn(cls, 'font-[var(--weight-title)]')}>{content}</th>
                    ) : (
                      <td key={c.id} className={cls}>{content}</td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
      {pageSize && sorted.length > pageSize && (
        <nav aria-label={`Páginas: ${caption}`} data-print="hide" className="flex items-center justify-end gap-[var(--space-2)] text-label text-muted">
          <p role="status" className="tabular">{`${at * pageSize + 1}–${Math.min((at + 1) * pageSize, sorted.length)} de ${sorted.length}`}</p>
          <button type="button" aria-label="Página anterior" disabled={at === 0} onClick={() => setPage(at - 1)} className={PAGER}><ChevronLeft aria-hidden className="size-5" /></button>
          <button type="button" aria-label="Próxima página" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} className={PAGER}><ChevronRight aria-hidden className="size-5" /></button>
        </nav>
      )}
    </div>
  );
}
