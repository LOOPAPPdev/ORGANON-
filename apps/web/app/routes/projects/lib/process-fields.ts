// Campos do diagnóstico AS-IS / TO-BE. O servidor valida de novo com o mesmo contrato do domínio.
import { CHANGE_KINDS, END, LINKS, LISTS, type Design, type ListName } from '@organon/abap-core/process';
import { BASIS, collect, typedFields, type FieldDef } from '../../sts5/lib/fields';

/** Documento de onde saem as opções. `levers` = intervenções do estudo STS5 do projeto. */
export interface Doc { design: Design; levers: readonly { id: string; label: string }[] }

export const KIND_LABEL: Record<(typeof CHANGE_KINDS)[number], string> = { remover: 'Remover etapa', automatizar: 'Automatizar etapa', alterar: 'Alterar etapa', incluir: 'Incluir etapa nova' };
export const LINK_LABEL: Record<(typeof LINKS)[number], string> = { nenhuma: 'Sem ligação', manual: 'Digitação manual', arquivo: 'Troca de arquivo', api: 'Automática (API)' };

type Named = { id: string; name?: string; text?: string };
const label = (x: Named) => `${x.id} · ${x.name ?? x.text}`;
export const named = (d: Design, id: string | null) => {
  const x = [...d.steps, ...d.systems, ...d.problems].find((i) => i.id === id);
  return x ? label(x) : '—';
};
const steps = (first?: string) => (d: Doc): (readonly [string, string])[] => [...(first ? [['', first] as const] : []), ...d.design.steps.map((s) => [s.id, label(s)] as const)];
const target = (first: string) => (d: Doc) => [...steps(first)(d), [END, 'Fim do processo'] as const];
const systems = (first: string) => (d: Doc) => [['', first] as const, ...d.design.systems.map((s) => [s.id, label(s)] as const)];
const claim: readonly FieldDef<Doc>[] = BASIS;
const EDIT = ['alterar'], AUTO = ['automatizar'], NEW = ['incluir'];

export const PROCESS_FIELDS: Record<ListName, readonly FieldDef<Doc>[]> = {
  steps: [
    { name: 'kind', label: 'Tipo', kind: 'select', options: () => [['tarefa', 'Tarefa'], ['decisao', 'Decisão (sim ou não)']] },
    { name: 'name', label: 'Etapa', max: 80, hint: 'Comece com um verbo. Uma decisão é uma pergunta.' },
    { name: 'actor', label: 'Quem faz', max: 60 },
    { name: 'minutes', label: 'Minutos por vez', kind: 'number', optional: true, hint: 'Deixe vazio se não souber.' },
    { name: 'system', label: 'Sistema usado', kind: 'select', options: systems('Nenhum ou não sei') },
    { name: 'next', label: 'Depois vai para', kind: 'select', options: target('A próxima da lista'), only: ['tarefa'] },
    { name: 'next', label: 'Se sim, vai para', kind: 'select', options: target('A próxima da lista'), only: ['decisao'] },
    { name: 'no', label: 'Se não, vai para', kind: 'select', options: target('Escolha'), only: ['decisao'] },
    ...claim,
    { name: 'auto', label: 'Já funciona sem uma pessoa', kind: 'check' },
  ],
  systems: [
    { name: 'name', label: 'Sistema', max: 60 },
    { name: 'use', label: 'Para que serve', max: 200, optional: true },
    { name: 'link', label: 'Ligação com os outros sistemas', kind: 'select', options: () => LINKS.map((l) => [l, LINK_LABEL[l]] as const) },
    ...claim,
  ],
  problems: [{ name: 'text', label: 'Problema', max: 300 }, { name: 'step', label: 'Em que etapa', kind: 'select', options: steps('No processo todo') }, ...claim],
  changes: [
    { name: 'kind', label: 'O que fazer', kind: 'select', options: () => CHANGE_KINDS.map((k) => [k, KIND_LABEL[k]] as const) },
    { name: 'step', label: 'Etapa', kind: 'select', options: steps(), only: ['remover', ...AUTO, ...EDIT] },
    { name: 'step', label: 'Depois de', kind: 'select', options: steps('No início do processo'), only: NEW },
    { name: 'name', label: 'Nome da etapa nova', max: 80, only: NEW },
    { name: 'actor', label: 'Quem faz', max: 60, only: NEW },
    { name: 'name', label: 'Novo nome', max: 80, optional: true, hint: 'Vazio mantém o atual.', only: EDIT },
    { name: 'actor', label: 'Novo responsável', max: 60, optional: true, hint: 'Vazio mantém o atual.', only: EDIT },
    { name: 'minutes', label: 'Minutos de uma pessoa, depois', kind: 'number', hint: 'Use 0 se ninguém precisa acompanhar.', only: AUTO },
    { name: 'minutes', label: 'Minutos por vez, depois', kind: 'number', optional: true, only: [...EDIT, ...NEW] },
    { name: 'system', label: 'Sistema', kind: 'select', options: systems('Sem mudança'), only: [...AUTO, ...EDIT] },
    { name: 'system', label: 'Sistema', kind: 'select', options: systems('Nenhum'), only: NEW },
    { name: 'solves', label: 'Problema que resolve', kind: 'select', options: (d) => [['', 'Nenhum da lista'], ...d.design.problems.map((g) => [g.id, label(g)] as const)] },
    { name: 'effect', label: 'Efeito esperado', max: 200 },
    { name: 'assumption', label: 'Premissa', max: 200, hint: 'O que precisa ser verdade.' },
    { name: 'criterion', label: 'Como validar', max: 200 },
    { name: 'lever', label: 'Intervenção do estudo STS5', kind: 'select', options: (d) => [['', 'Nenhuma'], ...d.levers.map((l) => [l.id, `${l.id} · ${l.label}`] as const)] },
  ],
};

/** Formulário → comando do domínio (`null` = intenção desconhecida). */
export function designCommandFrom(form: FormData) {
  const op = form.get('intent');
  const list = String(form.get('list') ?? '') as ListName;
  const id = String(form.get('id') ?? '');
  if (op === 'bring') return { op };
  if (op === 'move') return { op, id, to: form.get('to') };
  if (!Object.hasOwn(LISTS, list)) return null;
  if (op === 'remove') return { op, list, id };
  if (op === 'add') return { op, list, item: collect(PROCESS_FIELDS[list], form) };
  if (op === 'edit') return { op, list, id, rev: Number(form.get('rev') ?? -1), item: collect(PROCESS_FIELDS[list], form) };
  return null;
}

export const typedDesign = (form: FormData) => {
  const list = String(form.get('list') ?? '') as ListName;
  return Object.hasOwn(LISTS, list) ? typedFields(PROCESS_FIELDS[list], form) : [];
};
