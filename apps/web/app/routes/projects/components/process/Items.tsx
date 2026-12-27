import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Form } from 'react-router';
import { Button, Field, Heading, Select, Table, type TableColumn } from '@organon/ui';
import { LISTS, type Item, type ListName } from '@organon/abap-core/process';
import { Control } from '../../../sts5/components/Editor';
import { visible } from '../../../sts5/lib/fields';
import { PROCESS_FIELDS, type Doc } from '../../lib/process-fields';
import { usePending } from '../../lib/use-pending';

const Hidden = (values: Record<string, string | number>) => Object.entries(values).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />);

/** Item novo (`item` ausente) ou edição. O tipo escolhido decide os outros campos. */
function ItemForm({ doc, list, item, title, onCancel }: { doc: Doc; list: ListName; item?: Item<ListName>; title: string; onCancel?: () => void }) {
  const { busy } = usePending();
  const fields = PROCESS_FIELDS[list];
  const values = (item ?? {}) as Record<string, unknown>;
  const kindField = fields.find((f) => f.name === 'kind');
  const [kind, setKind] = useState(String(values.kind ?? kindField?.options!(doc)[0]![0] ?? ''));
  const box = useRef<HTMLFormElement>(null);
  // A edição abre abaixo da tabela: o foco vai junto.
  useEffect(() => { if (item) box.current?.focus(); }, [item]);
  return (
    <Form ref={box} tabIndex={-1} method="post" preventScrollReset aria-label={title} data-testid={item ? `edit-${list}` : `new-${list}`} className="flex flex-col gap-4 rounded-panel border border-line p-4">
      <Heading level={4} size="h4">{title}</Heading>
      {Hidden({ intent: item ? 'edit' : 'add', list, ...(item ? { id: item.id, rev: item.rev } : {}) })}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible(fields, kind).map((f) => f === kindField ? (
          <Field key="kind" label={f.label}>
            <Select name="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
              {f.options!(doc).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
        ) : <Control key={`${f.name}-${f.only?.join() ?? ''}`} f={f} study={doc} value={values[f.name]} />)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant={item ? 'primary' : 'secondary'} disabled={busy}>{item ? 'Salvar' : 'Adicionar'}</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>}
      </div>
    </Form>
  );
}

function Act({ values, label, children }: { values: Record<string, string>; label: string; children: ReactNode }) {
  const { busy } = usePending();
  return <Form method="post" preventScrollReset>{Hidden(values)}<Button type="submit" variant="ghost" size="sm" disabled={busy} aria-label={label}>{children}</Button></Form>;
}

/** Lista do processo: tabela com editar, mover e remover, e o formulário de um item novo. */
export function Items<L extends ListName>({ doc, list, caption, one, canWrite, columns, empty }: {
  doc: Doc;
  list: L;
  caption: string;
  /** Nome de um item, para os títulos: "etapa". */
  one: string;
  canWrite: boolean;
  columns: readonly { id: string; header: string; cell: (x: Item<L>) => ReactNode }[];
  empty: string;
}) {
  const [open, setOpen] = useState<{ id: string; rev: number } | null>(null);
  const [adding, setAdding] = useState(false);
  const rows = doc.design[list] as Item<L>[];
  const last = rows.at(-1)?.id;
  const [seen, setSeen] = useState(last);
  // Gravou: o item novo aparece na tabela e o formulário fecha.
  if (seen !== last) { setSeen(last); setAdding(false); }
  // Salvar aumenta a revisão do item, e a edição fecha sozinha.
  const editing = rows.find((x) => x.id === open?.id && x.rev === open.rev);
  const all: TableColumn<Item<L>>[] = columns.map((c, i) => ({ ...c, rowHeader: i === 0 }));
  if (canWrite)
    all.push({
      id: 'actions',
      header: 'Ações',
      cell: (x) => (
        <span className="flex flex-wrap">
          <Button type="button" variant="ghost" size="sm" aria-label={`Editar ${x.id}`} onClick={() => setOpen({ id: x.id, rev: x.rev })}>Editar</Button>
          {list === 'steps' && x !== rows[0] && <Act values={{ intent: 'move', id: x.id, to: 'up' }} label={`Subir ${x.id}`}>↑</Act>}
          {list === 'steps' && x !== rows.at(-1) && <Act values={{ intent: 'move', id: x.id, to: 'down' }} label={`Descer ${x.id}`}>↓</Act>}
          <Act values={{ intent: 'remove', list, id: x.id }} label={`Remover ${x.id}`}>Remover</Act>
        </span>
      ),
    });
  return (
    <div className="flex flex-col gap-4" data-testid={`list-${list}`}>
      {rows.length === 0 ? <p className="text-body text-muted">{empty}</p> : <Table caption={caption} columns={all} rows={rows} rowKey={(x) => x.id} density="compact" />}
      {canWrite && editing && <ItemForm key={`${editing.id}-${editing.rev}`} doc={doc} list={list} item={editing} title={`Editar ${editing.id}`} onCancel={() => setOpen(null)} />}
      {canWrite && !editing && (rows.length >= LISTS[list].max
        ? <p className="text-label text-muted">Limite de {LISTS[list].max} itens.</p>
        : adding
          ? <ItemForm key={last ?? 'first'} doc={doc} list={list} title={`Adicionar ${one}`} onCancel={() => setAdding(false)} />
          : <div><Button type="button" variant="secondary" onClick={() => setAdding(true)}>Adicionar {one}</Button></div>)}
    </div>
  );
}
