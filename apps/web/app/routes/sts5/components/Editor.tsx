import type { ReactNode } from 'react';
import { Form } from 'react-router';
import { Button, EvidenceTag, Field, Input, Select, StatusPill, Table, Textarea, type EvidenceKind, type TableColumn } from '@organon/ui';
import { LISTS, type Basis, type Item, type ListName, type Section, type Study } from '@organon/abap-core/sts5';
import { BASIS_LABEL, LIST_FIELDS, SECTION_FIELDS, type FieldDef } from '../lib/fields';
import { usePending } from '../../projects/lib/use-pending';

const KIND: Record<Basis, EvidenceKind> = { fato: 'extraido', hipotese: 'inferido', inferencia: 'inferido', projecao: 'simulado' };
/** O que a afirmação é, e de onde veio. */
export const Claim = ({ basis, source }: { basis: Basis; source: string }) => (
  <span className="flex min-w-28 flex-col items-start gap-1">
    <EvidenceTag kind={KIND[basis]} label={BASIS_LABEL[basis]} />
    {source && <span className="break-words text-label text-muted">{source}</span>}
  </span>
);

export function Control<S>({ f, study, value }: { f: FieldDef<S>; study: S; value?: unknown }) {
  const text = Array.isArray(value) ? value.join('\n') : value === undefined || value === null ? '' : String(value);
  if (f.kind === 'check')
    return (
      <label className="flex min-h-[var(--hit-min)] items-center gap-3 text-body">
        <input type="checkbox" name={f.name} defaultChecked={value === true} className="size-5" /> {f.label}
      </label>
    );
  if (f.kind === 'select')
    return (
      <Field label={f.label} hint={f.hint}>
        <Select name={f.name} defaultValue={text || f.initial}>
          {f.options!(study).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Select>
      </Field>
    );
  if (f.kind === 'lines' || f.kind === 'long')
    return (
      <Field label={f.label} hint={f.hint}>
        <Textarea name={f.name} rows={f.kind === 'long' ? 3 : 4} maxLength={f.max} defaultValue={text} />
      </Field>
    );
  return <Input label={f.optional ? `${f.label} (opcional)` : f.label} name={f.name} hint={f.hint} type={f.kind === 'date' ? 'date' : 'text'} inputMode={f.kind === 'number' ? 'decimal' : undefined} maxLength={f.max} required={!f.optional} defaultValue={f.kind === 'number' ? text.replace('.', ',') : text} autoComplete="off" />;
}

/** Parte do estudo salva inteira. O formulário volta ao texto gravado só quando esta parte muda. */
export function SectionForm({ study, section, canWrite }: { study: Study; section: Section; canWrite: boolean }) {
  const { busy } = usePending();
  const version = study.touched[section] ?? 0;
  const value = study[section] as Record<string, unknown>;
  return (
    <Form method="post" key={`${section}-${version}`} preventScrollReset className="flex flex-col gap-4" data-testid={`form-${section}`}>
      <input type="hidden" name="intent" value="set" />
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="revision" value={study.revision} />
      <fieldset disabled={!canWrite} className="grid gap-4 md:grid-cols-2">
        {SECTION_FIELDS[section].map((f) => <Control key={f.name} f={f} study={study} value={value[f.name]} />)}
      </fieldset>
      {canWrite && <div><Button type="submit" disabled={busy}>Salvar</Button></div>}
    </Form>
  );
}

/** Lista do estudo: tabela com remover e, abaixo, o formulário de um item novo. */
export function ListEditor<L extends ListName>({ study, list, canWrite, caption, columns, addLabel }: {
  study: Study;
  list: L;
  canWrite: boolean;
  caption: string;
  addLabel: string;
  columns: readonly { id: string; header: string; cell: (x: Item<L>) => ReactNode }[];
}) {
  const { busy } = usePending();
  const rows = study[list] as Item<L>[];
  const all: TableColumn<Item<L>>[] = columns.map((c, i) => ({ ...c, rowHeader: i === 0 }));
  if (canWrite)
    all.push({
      id: 'remove',
      header: 'Remover',
      cell: (x) => (
        <Form method="post" preventScrollReset>
          <input type="hidden" name="intent" value="remove" />
          <input type="hidden" name="list" value={list} />
          <input type="hidden" name="id" value={x.id} />
          <Button type="submit" variant="ghost" size="sm" disabled={busy} aria-label={`Remover ${x.id}`}>Remover</Button>
        </Form>
      ),
    });
  const full = rows.length >= LISTS[list].max;
  return (
    <div className="flex flex-col gap-4" data-testid={`list-${list}`}>
      {rows.length > 0 && <Table caption={caption} columns={all} rows={rows} rowKey={(x) => x.id} density="compact" />}
      {canWrite && full && <p className="text-label text-muted">Limite de {LISTS[list].max} itens.</p>}
      {canWrite && !full && (
        <Form method="post" key={`${list}-${rows.length}-${rows.at(-1)?.id ?? ''}`} preventScrollReset className="flex flex-col gap-4 rounded-panel border border-line p-4" aria-label={addLabel}>
          <input type="hidden" name="intent" value="add" />
          <input type="hidden" name="list" value={list} />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {LIST_FIELDS[list].map((f) => <Control key={f.name} f={f} study={study} />)}
          </div>
          <div><Button type="submit" variant="secondary" disabled={busy}>{addLabel}</Button></div>
        </Form>
      )}
    </div>
  );
}

const STATE = { bloqueada: { state: 'bloqueada', label: 'Bloqueada' }, pronta: { state: 'pronta', label: 'Pronta' }, concluida: { state: 'concluida', label: 'Concluída' } } as const;
export const ActivityPill = ({ state }: { state: keyof typeof STATE }) => <StatusPill {...STATE[state]} className="shrink-0" />;
