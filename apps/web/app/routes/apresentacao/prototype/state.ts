// Estado do protótipo móvel CLEMA (comportamento do handoff, reescrito).
// Puro: o reducer não lê relógio nem aleatório (timestamps e protocolo são simulados).
import {
  can, CAN, canMore, CHAT_SEED, DOCS, OPERATION, PHASES, roleOf, SEED_OP, SIM_PROTOCOL, STEPS,
  type ChatMessage, type DocId, type DriverKey, type DriverStatus, type Measure, type OpState, type RoleKey, type ScreenId,
} from '../data';

export interface NewOp { name: string; imo: string; agency: string; terminal: string; etb: string; etc: string; sludge: number }
export interface Notification { when: string; text: string }

export type MeasureKind = 'pre' | 'dur' | 'pos';

export interface ProtoState {
  role: RoleKey | null;
  stack: ScreenId[];
  op: OpState;
  offline: boolean;
  queue: string[];
  toast: string | null;
  eta: { v: string; who: string } | null;
  weatherDelay: boolean;
  rescheduled: boolean;
  dispatch: Record<DriverKey, DriverStatus>;
  messages: ChatMessage[];
  notifications: Notification[];
  seen: number;
  newOps: NewOp[];
}

export type ProtoEvent =
  | { type: 'LOGIN'; role: RoleKey }
  | { type: 'LOGOUT' }
  | { type: 'GO'; screen: ScreenId }
  | { type: 'RESET_TO'; screen: ScreenId }
  | { type: 'BACK' }
  | { type: 'COMPLETE_STEP' }
  | { type: 'SAVE_MEASURE'; kind: MeasureKind; value: number }
  | { type: 'ATTACH'; doc: DocId }
  | { type: 'VALIDATE'; doc: DocId }
  | { type: 'REJECT'; doc: DocId }
  | { type: 'SUBMIT' }
  | { type: 'CLOSE' }
  | { type: 'SET_OFFLINE'; offline: boolean }
  | { type: 'DISMISS_TOAST' }
  | { type: 'NEW_OP'; op: NewOp }
  | { type: 'SET_ETA'; value: string }
  | { type: 'SET_WEATHER_DELAY'; delay: boolean }
  | { type: 'RESCHEDULE' }
  | { type: 'DISPATCH'; drivers: DriverKey[] }
  | { type: 'DRIVER_RESPOND'; ok: boolean }
  | { type: 'SEND_MESSAGE'; text: string }
  | { type: 'SEE_NOTIFICATIONS' };

export interface ProtoInit {
  role?: RoleKey | null;
  screen?: ScreenId;
  op?: Partial<OpState>;
  offline?: boolean;
  weatherDelay?: boolean;
  dispatch?: Partial<Record<DriverKey, DriverStatus>>;
}

export const homeOf = (role: RoleKey): ScreenId => (role === 'paulo' ? 'mob' : 'painel');

export function initState(init: ProtoInit = {}): ProtoState {
  const role = init.role ?? null;
  const screen = init.screen ?? (role ? homeOf(role) : 'login');
  const stack: ScreenId[] = screen === 'login' || !role ? ['login'] : screen === homeOf(role) ? [screen] : [homeOf(role), screen];
  return {
    role: screen === 'login' ? null : role,
    stack,
    op: { ...SEED_OP, ...init.op, meas: { ...SEED_OP.meas, ...init.op?.meas }, docs: { ...SEED_OP.docs, ...init.op?.docs } },
    offline: init.offline ?? false,
    queue: [],
    toast: null,
    eta: null,
    weatherDelay: init.weatherDelay ?? false,
    rescheduled: false,
    dispatch: { paulo: 'nao_convocado', helio: 'nao_convocado', ...init.dispatch },
    messages: [...CHAT_SEED],
    notifications: [{ when: '14/11 08:10', text: 'João: navio fundeado (ANADOLU S).' }],
    seen: 0,
    newOps: [],
  };
}

export const unread = (s: ProtoState) => s.notifications.length - s.seen;

/** Valida dd/mm e dd/mm hh:mm. */
export const isDate = (v: string) => /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])$/.test(v.trim());
export const isDateTime = (v: string) => /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2]) ([01]\d|2[0-3]):[0-5]\d$/.test(v.trim());
/** dd/mm → número comparável (mesmo ano). */
export const dayKey = (v: string) => { const [d, m] = v.trim().split('/').map(Number); return (m ?? 0) * 100 + (d ?? 0); };

export const current = (s: ProtoState): ScreenId => s.stack[s.stack.length - 1] ?? 'login';

/** POS > DURANTE > PRE: vale a medição mais recente no fluxo. */
export function effective(op: OpState): { kind: MeasureKind; m: Measure } | null {
  if (op.meas.pos) return { kind: 'pos', m: op.meas.pos };
  if (op.meas.dur) return { kind: 'dur', m: op.meas.dur };
  if (op.meas.pre) return { kind: 'pre', m: op.meas.pre };
  return null;
}

export const nextStep = (op: OpState) => STEPS[op.done] ?? null;
export const phaseOfDone = (op: OpState): number => {
  const n = nextStep(op);
  return n ? n.phase : PHASES.length;
};
export const progress = (op: OpState) => Math.round((op.done / STEPS.length) * 100);

export function canComplete(op: OpState, role: RoleKey | null): boolean {
  const n = nextStep(op);
  if (!n || op.closed || role === null) return false;
  if (n.code === 'S16' || n.code === 'S17') return false; // só pelo fechamento (M12)
  return role === 'felipe' || n.owner === role;
}

export function checklist(op: OpState) {
  return [
    { id: 'steps', label: 'Etapas S01–S15 concluídas', ok: op.done >= 15, to: 'op' as ScreenId },
    { id: 'pos', label: 'Medição POS registrada', ok: op.meas.pos !== null, to: 'med' as ScreenId },
    { id: 'docs', label: 'Documentos D1–D4 validados', ok: DOCS.every((d) => op.docs[d.id] === 'validado'), to: 'docs' as ScreenId },
  ];
}

export const opStatus = (op: OpState): { label: string; state: 'executando' | 'concluida' } =>
  op.closed ? { label: 'Fechada', state: 'concluida' } : { label: 'Em andamento', state: 'executando' };

const MEASURE_ROLE: Record<MeasureKind, keyof typeof CAN> = { pre: 'pre', dur: 'dur', pos: 'pos' };
export const canMeasure = (kind: MeasureKind, role: RoleKey | null) => can(MEASURE_ROLE[kind], role);
export const ownMeasure = (role: RoleKey | null): MeasureKind | null =>
  (['pre', 'dur', 'pos'] as const).find((k) => canMeasure(k, role)) ?? null;

const KIND_LABEL: Record<MeasureKind, string> = { pre: 'PRE', dur: 'DURANTE', pos: 'POS' };
export const kindLabel = (k: MeasureKind) => KIND_LABEL[k];

/** Valida "14", "14,5" ou "14.5"; > 0. */
export function parseMeasure(raw: string): number | null {
  const t = raw.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  const v = Number(t);
  return v > 0 ? v : null;
}

const SIM_WHEN = '14/11 · agora';

function withToast(s: ProtoState, msg: string, queued?: string): ProtoState {
  const n = { ...s, notifications: [{ when: SIM_WHEN, text: msg }, ...s.notifications], seen: s.seen };
  if (s.offline && queued) return { ...n, queue: [...s.queue, queued], toast: `${msg} Pendente de envio.` };
  return { ...n, toast: msg };
}

export function reducer(s: ProtoState, e: ProtoEvent): ProtoState {
  if (s.op.closed && ['COMPLETE_STEP', 'SAVE_MEASURE', 'ATTACH', 'VALIDATE', 'REJECT', 'SUBMIT'].includes(e.type)) {
    return { ...s, toast: 'Operação fechada: só leitura.' };
  }
  switch (e.type) {
    case 'LOGIN':
      return { ...s, role: e.role, stack: [homeOf(e.role)], toast: null };
    case 'LOGOUT':
      return { ...s, role: null, stack: ['login'], toast: null };
    case 'GO':
      return current(s) === e.screen ? s : { ...s, stack: [...s.stack, e.screen] };
    case 'RESET_TO':
      return s.role ? { ...s, stack: e.screen === homeOf(s.role) ? [e.screen] : [homeOf(s.role), e.screen] } : s;
    case 'BACK':
      return s.stack.length > 1 ? { ...s, stack: s.stack.slice(0, -1) } : s;
    case 'COMPLETE_STEP': {
      const n = nextStep(s.op);
      if (!n || !canComplete(s.op, s.role)) return { ...s, toast: 'Seu papel não conclui esta etapa.' };
      return withToast({ ...s, op: { ...s.op, done: s.op.done + 1 } }, `${n.code} concluída por ${roleOf(s.role as RoleKey).name}.`, `Concluir ${n.code}`);
    }
    case 'SAVE_MEASURE': {
      if (!canMeasure(e.kind, s.role)) return { ...s, toast: 'Seu papel não registra esta medição.' };
      const m: Measure = { v: e.value, who: roleOf(s.role as RoleKey).name, when: SIM_WHEN };
      const label = kindLabel(e.kind);
      return withToast({ ...s, op: { ...s.op, meas: { ...s.op.meas, [e.kind]: m } } }, `Medição ${label} salva: ${e.value} m³.`, `Medição ${label} · ${e.value} m³`);
    }
    case 'ATTACH':
      if (!can('attach', s.role)) return { ...s, toast: 'Seu papel não anexa documentos.' };
      return withToast({ ...s, op: { ...s.op, docs: { ...s.op.docs, [e.doc]: 'anexado' } } }, `${e.doc} anexado.`, `Foto ${e.doc}`);
    case 'VALIDATE':
      if (!can('validate', s.role)) return { ...s, toast: 'Seu papel não valida documentos.' };
      return withToast({ ...s, op: { ...s.op, docs: { ...s.op.docs, [e.doc]: 'validado' } } }, `${e.doc} validado.`, `Validar ${e.doc}`);
    case 'REJECT':
      if (!can('validate', s.role)) return { ...s, toast: 'Seu papel não valida documentos.' };
      return withToast({ ...s, op: { ...s.op, docs: { ...s.op.docs, [e.doc]: 'reprovado' } } }, `${e.doc} reprovado. O autor foi avisado: “foto ilegível”.`, `Reprovar ${e.doc}`);
    case 'SUBMIT': {
      const ok = checklist(s.op).every((c) => c.ok);
      if (!can('close', s.role) || !ok || s.op.done !== 15) return { ...s, toast: 'Checklist incompleto ou papel sem permissão.' };
      return { ...s, op: { ...s.op, done: 16, protocol: SIM_PROTOCOL }, toast: `Certificados submetidos. Protocolo ${SIM_PROTOCOL} (simulado).` };
    }
    case 'CLOSE':
      if (!can('close', s.role) || s.op.done !== 16) return { ...s, toast: 'Submeta os certificados antes de encerrar.' };
      return { ...s, op: { ...s.op, done: 17, closed: true }, toast: `${OPERATION.name}: operação fechada, só leitura.` };
    case 'SET_OFFLINE':
      if (!e.offline && s.queue.length) {
        return {
          ...s, offline: false, queue: [], messages: s.messages.map((m) => ({ ...m, pending: false })),
          toast: `Sinal voltou. Enviado ${s.queue.length} de ${s.queue.length}.`,
        };
      }
      return { ...s, offline: e.offline };
    case 'DISMISS_TOAST':
      return { ...s, toast: null };
    case 'NEW_OP':
      if (!canMore('nova', s.role)) return { ...s, toast: 'Seu papel não abre operações.' };
      return withToast(
        { ...s, newOps: [e.op, ...s.newOps], stack: s.role ? [homeOf(s.role), 'ops'] : s.stack },
        `Operação ${e.op.name} aberta em S05 (S01–S04 concluídas). Equipe avisada.`,
        `Nova operação ${e.op.name}`,
      );
    case 'SET_ETA':
      if (!canMore('eta', s.role)) return { ...s, toast: 'Seu papel não lança ETA.' };
      return withToast({ ...s, eta: { v: e.value, who: roleOf(s.role as RoleKey).name } }, `ETA manual ${e.value} lançado por ${roleOf(s.role as RoleKey).name}.`, `ETA ${e.value}`);
    case 'SET_WEATHER_DELAY':
      return { ...s, weatherDelay: e.delay };
    case 'RESCHEDULE': {
      const dispatch = Object.fromEntries(Object.entries(s.dispatch).map(([k, v]) => [k, v === 'nao_convocado' ? v : 'reconfirmar'])) as ProtoState['dispatch'];
      return withToast({ ...s, rescheduled: true, dispatch }, `${OPERATION.name} reprogramada por clima. Motoristas a reconfirmar.`, 'Reprogramar operação');
    }
    case 'DISPATCH': {
      if (!canMore('dispatch', s.role) || e.drivers.length === 0) return { ...s, toast: 'Escolha ao menos um motorista.' };
      const dispatch = { ...s.dispatch };
      for (const d of e.drivers) dispatch[d] = 'aguardando';
      return withToast({ ...s, dispatch }, `Convocação enviada a ${e.drivers.length} motorista(s).`, 'Enviar convocação');
    }
    case 'DRIVER_RESPOND':
      if (s.role !== 'paulo' || s.dispatch.paulo === 'nao_convocado') return s;
      return withToast({ ...s, dispatch: { ...s.dispatch, paulo: e.ok ? 'confirmou' : 'recusou' } }, e.ok ? 'Paulo confirmou a disponibilidade.' : 'Paulo não pode nesta operação.', 'Resposta do motorista');
    case 'SEND_MESSAGE': {
      const text = e.text.trim();
      if (!text || !s.role) return s;
      const r = roleOf(s.role);
      const m: ChatMessage = { who: r.name, role: r.role, when: SIM_WHEN, text, pending: s.offline };
      return { ...s, messages: [...s.messages, m], queue: s.offline ? [...s.queue, 'Mensagem no chat'] : s.queue };
    }
    case 'SEE_NOTIFICATIONS':
      return { ...s, seen: s.notifications.length };
  }
}
