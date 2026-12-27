import { BASES, HORIZONS, LEVERAGE_POINTS, LISTS, RATE_KINDS, SECTIONS, TIME_UNITS, type Basis, type ListName, type Section, type Study } from '@organon/abap-core/sts5';

export const BASIS_LABEL: Record<Basis, string> = { fato: 'Fato', hipotese: 'Hipótese', inferencia: 'Inferência', projecao: 'Projeção' };
export const RATE_LABEL: Record<(typeof RATE_KINDS)[number], string> = { constante: 'Quantidade fixa', proporcional: 'Parte de um estoque', meta: 'Corrige até uma meta' };

type Options = readonly (readonly [value: string, label: string])[];
/** `S` = documento de onde saem as opções. */
export interface FieldDef<S = Study> {
  name: string;
  label: string;
  kind?: 'text' | 'number' | 'date' | 'check' | 'lines' | 'long' | 'select';
  hint?: string;
  optional?: boolean;
  max?: number;
  options?: (s: S) => Options;
  initial?: string;
  /** Só aparece quando o campo `kind` tem um destes valores. */
  only?: readonly string[];
}

const named = (l: 'actors' | 'factors' | 'stocks' | 'flows') => (s: Study): Options => s[l].map((x) => [x.id, x.name]);
const orOutside = (label: string) => (s: Study): Options => [['', label], ...named('stocks')(s)];
export const nameOf = (s: Study, id: string | null) => [...s.actors, ...s.factors, ...s.stocks, ...s.flows].find((x) => x.id === id)?.name ?? '—';
export const linkLabel = (s: Study, id: string) => {
  const l = s.links.find((x) => x.id === id);
  return l ? `${nameOf(s, l.from)} → ${nameOf(s, l.to)}` : '—';
};

const NAME: FieldDef = { name: 'name', label: 'Nome', max: 40 };
const UNIT: FieldDef = { name: 'unit', label: 'Unidade', max: 30, optional: true };
export const BASIS: readonly FieldDef<unknown>[] = [
  { name: 'basis', label: 'O que é', kind: 'select', options: () => BASES.map((b) => [b, BASIS_LABEL[b]]), initial: 'hipotese' },
  { name: 'source', label: 'Fonte', max: 300, optional: true, hint: 'Um fato precisa de fonte.' },
];

/** Campos de cada lista. O servidor valida de novo com o mesmo contrato do domínio. */
export const LIST_FIELDS: Record<ListName, readonly FieldDef[]> = {
  actors: [NAME, { name: 'role', label: 'Papel', max: 120, optional: true }, { name: 'interest', label: 'Interesse', max: 200, optional: true }],
  ties: [{ name: 'from', label: 'De', kind: 'select', options: named('actors') }, { name: 'label', label: 'O que faz', max: 120 }, { name: 'to', label: 'Para', kind: 'select', options: named('actors') }, ...BASIS],
  factors: [{ ...NAME, hint: 'Algo que sobe ou desce.' }, UNIT, ...BASIS],
  links: [
    { name: 'from', label: 'Quando este fator sobe', kind: 'select', options: named('factors') },
    { name: 'to', label: 'este outro', kind: 'select', options: named('factors') },
    { name: 'polarity', label: 'faz o quê', kind: 'select', options: () => [['+', 'Sobe junto (+)'], ['-', 'Vai ao contrário (−)']] },
    { name: 'why', label: 'Por quê', max: 200, optional: true },
    ...BASIS,
    { name: 'delay', label: 'O efeito demora', kind: 'check' },
  ],
  stocks: [{ ...NAME, hint: 'O que se acumula.' }, UNIT, { name: 'initial', label: 'Valor inicial', kind: 'number' }, ...BASIS],
  flows: [
    NAME,
    { name: 'from', label: 'Sai de', kind: 'select', options: orOutside('Fora do sistema') },
    { name: 'to', label: 'Entra em', kind: 'select', options: orOutside('Fora do sistema') },
    { name: 'rate', label: 'Ritmo', kind: 'select', options: () => RATE_KINDS.map((k) => [k, RATE_LABEL[k]]) },
    { name: 'value', label: 'Valor do ritmo', kind: 'number', hint: 'Fixa: quantidade por tempo. Parte: 0,25 é 25%. Meta: tempo para corrigir.' },
    { name: 'of', label: 'Estoque que define o ritmo', kind: 'select', options: orOutside('Não se aplica') },
    { name: 'goal', label: 'Meta', kind: 'number', optional: true, hint: 'Só para o ritmo que corrige.' },
    ...BASIS,
  ],
  scenarios: [{ ...NAME, max: 24 }, { name: 'flow', label: 'Fluxo que muda', kind: 'select', options: named('flows') }, { name: 'percent', label: 'Mudança em %', kind: 'number', hint: 'Exemplo: -20 ou 50.' }, { name: 'assumption', label: 'Premissa', max: 300 }],
  interventions: [
    { name: 'problem', label: 'Problema', max: 200 },
    { name: 'mechanism', label: 'Causa em que age', kind: 'select', options: (s) => s.links.map((l) => [l.id, linkLabel(s, l.id)]) },
    { name: 'point', label: 'Ponto de alavancagem', kind: 'select', options: () => LEVERAGE_POINTS.map((p) => [String(p.point), `${p.point} · ${p.name}`]) },
    { name: 'action', label: 'Intervenção', max: 200 },
    { name: 'effect', label: 'Efeito esperado', max: 200 },
    { name: 'assumption', label: 'Premissa', max: 200 },
    { name: 'criterion', label: 'Como validar', max: 200 },
    { name: 'source', label: 'Fonte', max: 300 },
  ],
  statements: [{ name: 'text', label: 'Afirmação', max: 300 }, ...BASIS],
  indicators: [NAME, UNIT, { name: 'baseline', label: 'Ponto de partida', kind: 'number' }, { name: 'target', label: 'Meta', kind: 'number' }, { name: 'current', label: 'Valor medido', kind: 'number', optional: true }, { name: 'measuredAt', label: 'Data da medição', kind: 'date', optional: true }, { name: 'source', label: 'Fonte', max: 300 }],
};

export const SECTION_FIELDS: Record<Section, readonly FieldDef[]> = {
  problem: [{ name: 'statement', label: 'Qual é o problema?', kind: 'long', max: 600 }, { name: 'affected', label: 'Quem ele afeta?', kind: 'long', max: 600 }],
  boundary: [{ name: 'inside', label: 'Dentro do sistema', kind: 'lines', hint: 'Um item por linha.' }, { name: 'outside', label: 'Fora do sistema', kind: 'lines', hint: 'Um item por linha.' }],
  iceberg: [
    { name: 'events', label: 'Eventos: o que se vê', kind: 'lines', hint: 'Um item por linha.' },
    { name: 'patterns', label: 'Padrões: o que se repete', kind: 'lines', hint: 'Um item por linha.' },
    { name: 'structures', label: 'Estruturas: o que causa', kind: 'lines', hint: 'Um item por linha.' },
    { name: 'mental', label: 'Modelos mentais: no que se acredita', kind: 'lines', hint: 'Um item por linha.' },
  ],
  hypothesis: [{ name: 'statement', label: 'Como os laços geram o problema?', kind: 'long', max: 600 }],
  horizon: [
    { name: 'length', label: 'Duração', kind: 'select', options: () => HORIZONS.map((h) => [String(h), String(h)]) },
    { name: 'unit', label: 'Unidade de tempo', kind: 'select', options: () => TIME_UNITS.map((u) => [u, u]) },
  ],
};

const NUMERIC_SELECT = new Set(['point', 'length']);
const THOUSANDS = /^-?[1-9]\d{0,2}(\.\d{3})+$/;
/** "1.250,5" e "1250.5" valem o mesmo; "1.000" é mil. Vazio vira `null`; texto que não é número vira NaN, e o contrato recusa. */
export function toNumber(raw: string): number | null {
  const t = raw.trim().replace(/\s/g, '');
  if (!t) return null;
  return Number(t.includes(',') || THOUSANDS.test(t) ? t.replace(/\./g, '').replace(',', '.') : t);
}
const valueOf = (f: FieldDef<never>, form: FormData): unknown => {
  const raw = String(form.get(f.name) ?? '');
  if (f.kind === 'check') return raw === 'on';
  if (f.kind === 'number' || NUMERIC_SELECT.has(f.name)) return toNumber(raw);
  if (f.kind === 'lines') return raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (f.kind === 'date' || (f.kind === 'select' && raw === '')) return raw || null;
  return raw;
};
/** Campos que valem para o tipo escolhido. */
export const visible = <S,>(fields: readonly FieldDef<S>[], kind: string) => fields.filter((f) => !f.only || f.only.includes(kind));
export const collect = (fields: readonly FieldDef<never>[], form: FormData) => Object.fromEntries(visible(fields, String(form.get('kind') ?? '')).map((f) => [f.name, valueOf(f, form)]));

/** Formulário → comando do estudo (`null` = intenção desconhecida). */
export function commandFrom(form: FormData) {
  const intent = form.get('intent');
  const list = String(form.get('list') ?? '') as ListName;
  const section = String(form.get('section') ?? '') as Section;
  if (intent === 'add' && Object.hasOwn(LISTS, list)) return { op: 'add' as const, list, item: collect(LIST_FIELDS[list], form) };
  if (intent === 'remove' && Object.hasOwn(LISTS, list)) return { op: 'remove' as const, list, id: String(form.get('id') ?? '') };
  if (intent === 'set' && Object.hasOwn(SECTIONS, section)) return { op: 'set' as const, section, value: collect(SECTION_FIELDS[section], form), revision: Number(form.get('revision') ?? 0) };
  return null;
}

/** O texto da pessoa em uma parte recusada por conflito, para ela não perder o que escreveu. */
export const typedIn = (section: Section, form: FormData) => typedFields(SECTION_FIELDS[section], form);
export const typedFields = (fields: readonly FieldDef<never>[], form: FormData) =>
  visible(fields, String(form.get('kind') ?? '')).map((f) => ({ label: f.label, text: String(form.get(f.name) ?? '') })).filter((t) => t.text.trim());
