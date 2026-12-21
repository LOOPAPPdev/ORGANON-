import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '../lib/cn';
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
  density?: 'comfortable' | 'compact';
  className?: string;
}

const ALIGN = { start: 'text-left', center: 'text-center', end: 'text-right' } as const;
const SORT_LABEL: Record<SortDir, string> = { asc: 'crescente', desc: 'decrescente' };

/**
 * Tabela de dados (atividades, histórico, tokens). Contêiner único com raio de painel e divisórias hairline.
 * Ordenação por botão no cabeçalho com `aria-sort` + ícone + texto (nunca só cor).
 */
export function Table<T>({
  columns, rows, rowKey, caption, hideCaption = true, sort, defaultSort = null, onSortChange,
  onRowClick, selectedKey, loading, empty, density = 'comfortable', className,
}: TableProps<T>) {
  const [inner, setInner] = useState<TableSort | null>(defaultSort);
  const current = sort !== undefined ? sort : inner;
  const setSort = (s: TableSort | null) => { if (sort === undefined) setInner(s); onSortChange?.(s); };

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
  const cellPad = density === 'compact' ? 'px-3 py-2' : 'px-4 py-3';

  return (
    <div className={cn('relative w-full overflow-x-auto rounded-panel ring-1 ring-line', className)}>
      <table className="w-full border-collapse text-body" aria-busy={loading || undefined}>
        <caption className={cn('text-left text-label text-muted', hideCaption ? 'sr-only' : 'px-4 py-2')}>{caption}</caption>
        <thead className="bg-bg-subtle">
          <tr>
            {columns.map((c) => {
              const active = current?.id === c.id ? current.dir : undefined;
              const ariaSort = active === 'asc' ? 'ascending' : active === 'desc' ? 'descending' : c.sortValue ? 'none' : undefined;
              return (
                <th
                  key={c.id}
                  scope="col"
                  aria-sort={ariaSort}
                  className={cn('border-b border-line text-label font-[var(--weight-title)] text-muted', ALIGN[c.align ?? 'start'], cellPad, c.className)}
                >
                  {c.sortValue ? (
                    <button
                      type="button"
                      onClick={() => cycle(c.id)}
                      className={cn(
                        'inline-flex min-h-[var(--hit-min)] items-center gap-1 rounded-pill hover:text-text',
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
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            [0, 1, 2].map((i) => (
              <tr key={`sk-${i}`}>
                {columns.map((c) => <td key={c.id} className={cn('border-b border-line', cellPad)}><Skeleton className="w-3/4" /></td>)}
              </tr>
            ))
          ) : sorted.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="p-6 text-center text-cta text-muted">{empty ?? 'Sem dados'}</td>
            </tr>
          ) : (
            sorted.map((row, ri) => {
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
  );
}
