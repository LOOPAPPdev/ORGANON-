// Telas M00, M01, M02, M05, M07 e M12 do protótipo CLEMA, reskinadas no SOT.
import { useState, type Dispatch } from 'react';
import { Button, cn, Input, StatusPill, Dialog } from '@organon/ui';
import {
  DIVERGENCE_M3, DOCS, HISTORY, HISTORY_TOTAL, MONTHS, OPERATION, PHASES, ROLE_CARD, ROLES, SCREENS, STEPS, can, roleOf,
  type MonthKey, type ScreenId,
} from '../data';
import {
  canComplete, checklist, effective, kindLabel, nextStep, opStatus, ownMeasure, parseMeasure, phaseOfDone, progress,
  type MeasureKind, type ProtoEvent, type ProtoState,
} from './state';
import { Icon } from './icons';
import { Alert, DocPill, NavRow, Panel, Progress, SectionLabel, Sim, TOUCH, TOUCH_ROW } from './parts';

export interface ScreenProps {
  s: ProtoState;
  send: Dispatch<ProtoEvent>;
}

// ---------- M00 Login ----------
export function Login({ send }: ScreenProps) {
  return (
    <div data-screen-label="M00 Login" className="flex flex-1 flex-col overflow-y-auto bg-bg">
      <div className="flex flex-col gap-2 bg-action px-6 pb-7 pt-12 text-on-action">
        <span aria-hidden className="grid size-11 place-items-center rounded-field bg-surface text-title text-action">C</span>
        <p className="mt-2 text-title tracking-[0.04em]">CLEANSEA</p>
        <p className="text-cta">Operational workspace</p>
      </div>
      <div className="flex flex-col gap-3 px-4 py-5">
        <h2 className="text-title">Entrar</h2>
        <p className="text-cta text-muted">
          Sessão de demonstração. Escolha o papel; a home e as permissões mudam, os dados não. <Sim className="ml-1 align-middle" />
        </p>
        {ROLES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => send({ type: 'LOGIN', role: r.key })}
            className={cn(TOUCH_ROW, 'flex items-center gap-3 rounded-panel border border-line bg-surface px-4 py-2 text-left hover:bg-field')}
          >
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-pill bg-action-soft text-cta text-action">{r.name[0]}</span>
            <span className="flex flex-1 flex-col">
              <span className="text-body font-[var(--weight-title)]">{r.name}</span>
              <span className="text-label text-muted">{r.role} · {r.home}</span>
            </span>
            <Icon name="chevronRight" className="size-4 text-muted" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- Acesso negado ----------
export function Denied({ send, s }: ScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <Icon name="lock" className="size-8 text-muted" />
      <p className="text-body">Seu papel não tem acesso a esta ação. Fale com Felipe.</p>
      <Button variant="outline" onClick={() => s.role && send({ type: 'LOGIN', role: s.role })}>Voltar ao início</Button>
    </div>
  );
}

// ---------- Tela pendente (fora do escopo mínimo desta entrega) ----------
export function Pending({ screen }: { screen: ScreenId }) {
  const meta = SCREENS[screen];
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <StatusPill state="bloqueada" label="Tela pendente" />
      <p className="text-title">{meta.code} {meta.title}</p>
      <p className="text-cta text-muted">Esta tela do protótipo CLEMA ainda não foi refeita no SOT. A narração continua; o comportamento está descrito no roteiro.</p>
    </div>
  );
}

// ---------- M01 Painel ----------
function RoleCard({ s, send }: ScreenProps) {
  if (!s.role) return null;
  const c = ROLE_CARD[s.role];
  return (
    <Panel label="Cartão do papel" className="bg-action-soft">
      <p className="text-title">{c.title}</p>
      <p className="text-cta text-muted">{c.text}</p>
      <Button onClick={() => send({ type: 'GO', screen: c.to })}>{c.cta}</Button>
    </Panel>
  );
}

function Insights() {
  const [month, setMonth] = useState<MonthKey | 'hist'>('nov');
  const m = month === 'hist' ? { label: 'Histórico', ...HISTORY_TOTAL } : MONTHS.find((x) => x.key === month);
  if (!m) return null;
  return (
    <Panel label="Resumo da empresa">
      <div className="flex items-center justify-between gap-2">
        <SectionLabel>Resumo da empresa · Coletas</SectionLabel>
        <Sim />
      </div>
      <div role="group" aria-label="Mês" className="flex gap-1 overflow-x-auto">
        {[...MONTHS.map((x) => ({ id: x.key as MonthKey | 'hist', label: x.key.toUpperCase() })), { id: 'hist' as const, label: 'Histórico' }].map((it) => (
          <button
            key={it.id}
            type="button"
            aria-pressed={month === it.id}
            onClick={() => setMonth(it.id)}
            className={cn(TOUCH, 'shrink-0 rounded-pill px-3 text-cta', month === it.id ? 'bg-action-soft text-action' : 'bg-field text-muted')}
          >
            {it.label}
          </button>
        ))}
      </div>
      <div role="img" aria-label={`${m.label}: óleo ${m.oil} m³, garbage ${m.garbage}. ${m.source}.`} className="flex flex-col overflow-hidden rounded-panel border border-line">
        <div className="flex items-baseline justify-between bg-field px-4 py-3">
          <span className="text-label text-muted">TAIFA / GARBAGE · unid. a confirmar</span>
          <span className="text-title tabular">{m.garbage}</span>
        </div>
        <div className="flex items-baseline justify-between bg-gradient-panel px-4 py-5">
          <span className="text-label text-muted">OIL · m³</span>
          <span className="text-h3 tabular text-action">{m.oil}</span>
        </div>
      </div>
      <p className="text-label text-muted">{m.source}</p>
    </Panel>
  );
}

/** Substitui o mapa Leaflet do widget cleansea-tracking: SVG estático, sem rede, cores por token. */
export function StaticTrackingMap() {
  return (
    <Panel label="Acompanhamento ao vivo">
      <div className="flex items-center justify-between gap-2">
        <SectionLabel>Acompanhamento ao vivo</SectionLabel>
        <Sim />
      </div>
      <svg viewBox="0 0 100 60" role="img" aria-label="Mapa estático do canal do Porto de Santos com a posição simulada do ANADOLU S" className="w-full rounded-field bg-viz-4">
        <title>Posição simulada do ANADOLU S</title>
        <path d="M0 0 H100 V18 C80 22 70 14 55 20 C40 26 30 18 0 24 Z" className="fill-bg" />
        <path d="M0 60 H100 V44 C80 40 66 48 50 42 C34 36 20 46 0 40 Z" className="fill-bg" />
        <path d="M6 32 C30 30 60 34 94 30" className="fill-none stroke-viz-2" strokeDasharray="2 2" strokeWidth="0.6" />
        <circle cx="70" cy="31" r="2.4" className="fill-action" />
        <circle cx="70" cy="31" r="4.5" className="fill-none stroke-action" strokeWidth="0.4" />
        <text x="70" y="27" textAnchor="middle" className="fill-text text-[0.25rem]">ANADOLU S</text>
        <text x="8" y="14" className="fill-muted text-[0.22rem]">Terminal Saboo III</text>
      </svg>
      <p className="text-label text-muted">Mapa estático: sem serviço externo nesta versão. Posição AIS SIMULADA.</p>
    </Panel>
  );
}

function HistoryTable({ send }: ScreenProps) {
  return (
    <Panel label="Histórico de coletas">
      <SectionLabel>Histórico de coletas · POS</SectionLabel>
      <table className="w-full text-cta">
        <thead className="text-label text-muted">
          <tr><th className="py-1 text-left font-[var(--weight-title)]">Navio</th><th className="text-right font-[var(--weight-title)]">Óleo</th><th className="text-right font-[var(--weight-title)]">TAIFA</th></tr>
        </thead>
        <tbody>
          {HISTORY.map((h) => (
            <tr key={h.vessel} className="border-t border-line">
              <td className="py-2">{h.vessel}</td>
              <td className="text-right tabular">{h.oil}</td>
              <td className="text-right tabular">{h.taifa}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button variant="outline" onClick={() => send({ type: 'GO', screen: 'cliente' })}>Ver navios</Button>
    </Panel>
  );
}

function OpSummary({ s, send }: ScreenProps) {
  const st = opStatus(s.op);
  return (
    <Panel label="Operação em curso">
      <div className="flex items-center justify-between gap-2">
        <p className="text-title">{OPERATION.name}</p>
        <StatusPill state={st.state} label={st.label} />
      </div>
      <p className="text-label text-muted">
        IMO {OPERATION.imo} · {OPERATION.agency} · {OPERATION.terminal} · ETB {OPERATION.etb} · ETC {OPERATION.etc}
      </p>
      <Progress value={progress(s.op)} label="Progresso da operação" />
      <p className="text-label text-muted tabular">{progress(s.op)}% · {s.op.done} de {STEPS.length} etapas</p>
      <Button onClick={() => send({ type: 'GO', screen: 'op' })}>Abrir operação</Button>
    </Panel>
  );
}

export function Painel(p: ScreenProps) {
  return (
    <div data-screen-label="M01 Painel" className="flex flex-col gap-3">
      <RoleCard {...p} />
      <Insights />
      <OpSummary {...p} />
      <StaticTrackingMap />
      <HistoryTable {...p} />
    </div>
  );
}

// ---------- M02 Operação ----------
export function Operacao({ s, send }: ScreenProps) {
  const st = opStatus(s.op);
  const n = nextStep(s.op);
  const phase = phaseOfDone(s.op);
  const eff = effective(s.op);
  const attached = DOCS.filter((d) => s.op.docs[d.id] !== 'faltando' && s.op.docs[d.id] !== 'reprovado').length;
  return (
    <div data-screen-label="M02 Operação" className="flex flex-col gap-3">
      <Panel label="Operação">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-title">{OPERATION.name}</h2>
          <Sim />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill state={st.state} label={st.label} />
          <span className="text-label text-muted">{OPERATION.date} · {OPERATION.agency} · {OPERATION.terminal}</span>
        </div>
      </Panel>
      {!s.op.closed && (
        <Alert action={<Button variant="outline" onClick={() => send({ type: 'GO', screen: 'med' })}>Ver</Button>}>
          ETC informado pelo navio ({OPERATION.etcVessel}) difere do comercial ({OPERATION.etc}).
        </Alert>
      )}
      <Panel label="Progresso">
        <Progress value={progress(s.op)} label="Progresso por fase" />
        <ol className="flex justify-between gap-1" aria-label="Fases">
          {PHASES.map((name, i) => {
            const idx = i + 1;
            const done = idx < phase || s.op.closed;
            const cur = idx === phase && !s.op.closed;
            return (
              <li key={name} title={name} aria-current={cur ? 'step' : undefined} className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    'grid size-7 place-items-center rounded-pill border text-label tabular',
                    done ? 'border-action bg-action text-on-action' : cur ? 'border-action bg-action-soft text-action' : 'border-line text-muted',
                  )}
                >
                  {done ? <Icon name="check" className="size-3.5" /> : idx}
                </span>
                <span className="sr-only">{name}{done ? ' concluída' : cur ? ' em curso' : ' futura'}</span>
              </li>
            );
          })}
        </ol>
        {n ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-cta">
              <span className="text-muted">Próxima · {roleOf(n.owner).name} / </span>
              {n.code} {n.name}
            </p>
            {n.code === 'S16' || n.code === 'S17' ? (
              <Button variant="outline" onClick={() => send({ type: 'GO', screen: 'fechar' })}>Ir ao fechamento</Button>
            ) : (
              <Button variant="outline" disabled={!canComplete(s.op, s.role)} onClick={() => send({ type: 'COMPLETE_STEP' })}>Concluir</Button>
            )}
          </div>
        ) : (
          <p className="text-cta text-muted">Todas as etapas concluídas.</p>
        )}
      </Panel>
      <Panel label="Atalhos">
        <NavRow title="MEDIÇÃO" detail={eff ? `${kindLabel(eff.kind)} ${eff.m.v} m³ vale` : 'Sem medição'} onClick={() => send({ type: 'GO', screen: 'med' })} />
        <NavRow title="Navio · ETA" detail="Posição AIS e clima" onClick={() => send({ type: 'GO', screen: 'navio' })} trailing={<Icon name="ship" className="size-4 text-muted" />} />
        <NavRow title="Documentos D1–D4" detail={`${attached} de 4 anexados`} onClick={() => send({ type: 'GO', screen: 'docs' })} />
      </Panel>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => send({ type: 'GO', screen: 'mob' })}>Mobilizar</Button>
        <Button variant="secondary" onClick={() => send({ type: 'GO', screen: 'chat' })}>Chat</Button>
      </div>
      <Button variant="outline" fullWidth onClick={() => send({ type: 'GO', screen: 'fechar' })}>Fechar operação</Button>
    </div>
  );
}

// ---------- M05 Medições ----------
const KINDS: readonly MeasureKind[] = ['pre', 'dur', 'pos'];

export function Medicoes({ s, send }: ScreenProps) {
  const eff = effective(s.op);
  const own = ownMeasure(s.role);
  const [raw, setRaw] = useState('');
  const [error, setError] = useState<string | undefined>();
  const pre = s.op.meas.pre;
  const diverges = eff && pre && Math.abs(eff.m.v - pre.v) > DIVERGENCE_M3;
  const save = () => {
    if (!own) return;
    const v = parseMeasure(raw);
    if (v === null) { setError('Informe um número maior que zero (vírgula ou ponto).'); return; }
    setError(undefined);
    setRaw('');
    send({ type: 'SAVE_MEASURE', kind: own, value: v });
  };
  return (
    <div data-screen-label="M05 Medições" className="flex flex-col gap-3">
      {s.offline && (
        <div role="status" className="flex items-center justify-between gap-2 rounded-field bg-ink px-3 py-2 text-cta text-bg">
          <span>Sem sinal. Você pode continuar; enviaremos depois.</span>
          <span className="tabular">Fila ({s.queue.length})</span>
        </div>
      )}
      <Panel label="Medições do sludge">
        <div className="flex items-center justify-between gap-2">
          <SectionLabel>Sludge · {OPERATION.name}</SectionLabel>
          <Sim />
        </div>
        <ul className="grid grid-cols-3 gap-2">
          {KINDS.map((k) => {
            const m = s.op.meas[k];
            const isEff = eff?.kind === k;
            return (
              <li key={k} className={cn('flex flex-col gap-1 rounded-field border p-2', isEff ? 'border-action' : 'border-line')}>
                <span className="flex items-center justify-between gap-1 text-label text-muted">
                  {kindLabel(k)}
                  {isEff && <span className="rounded-pill bg-action px-1.5 text-on-action">VALE</span>}
                </span>
                <span className="text-title tabular">{m ? `${m.v} m³` : '—'}</span>
                <span className="truncate text-label text-muted">{m ? `${m.who} · ${m.when}` : 'Pendente'}</span>
              </li>
            );
          })}
        </ul>
        <p className="text-label text-muted">Regra: POS vale mais que DURANTE, que vale mais que PRE.</p>
      </Panel>
      {diverges && (
        <Alert>Divergência de {Math.abs((eff?.m.v ?? 0) - (pre?.v ?? 0))} m³ entre o valor efetivo e a PRE. Margem de {DIVERGENCE_M3} m³ (ilustrativa).</Alert>
      )}
      <Panel label="Registrar medição">
        {own ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => { e.preventDefault(); save(); }}
            noValidate
          >
            <Input
              label={`Medição ${kindLabel(own)} (m³)`}
              placeholder="ex.: 14"
              inputMode="decimal"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              error={error}
              disabled={s.op.closed}
            />
            <p aria-live="polite" className="sr-only">{error ?? ''}</p>
            <Button type="submit" disabled={s.op.closed}>Salvar {kindLabel(own)}</Button>
          </form>
        ) : (
          <p className="text-cta text-muted">Seu papel só lê as medições.</p>
        )}
      </Panel>
    </div>
  );
}

// ---------- M07 Documentos ----------
export function Documentos({ s, send }: ScreenProps) {
  const attach = can('attach', s.role) && !s.op.closed;
  const validate = can('validate', s.role) && !s.op.closed;
  return (
    <div data-screen-label="M07 Documentos" className="flex flex-col gap-3">
      <Panel label="Documentos da operação">
        <div className="flex items-center justify-between gap-2">
          <SectionLabel>Documentos D1–D4</SectionLabel>
          <Sim />
        </div>
        <ul className="flex flex-col">
          {DOCS.map((d) => {
            const st = s.op.docs[d.id];
            return (
              <li key={d.id} className="flex flex-col gap-2 border-b border-line py-3 last:border-b-0">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className={cn('grid h-12 w-10 shrink-0 place-items-center rounded-hair border text-label', st === 'faltando' ? 'border-dashed border-gray text-muted' : 'border-line bg-field')}
                  >
                    {d.id}
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="text-cta font-[var(--weight-title)]">{d.id} · {d.name}</span>
                    <span className="text-label text-muted">{d.method} · {d.author}</span>
                  </span>
                  <DocPill status={st} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {attach && (st === 'faltando' || st === 'reprovado') && (
                    <>
                      <Button variant="secondary" iconLeft={<Icon name="camera" className="size-4" />} onClick={() => send({ type: 'ATTACH', doc: d.id })}>Câmera</Button>
                      <Button variant="secondary" iconLeft={<Icon name="upload" className="size-4" />} onClick={() => send({ type: 'ATTACH', doc: d.id })}>Arquivo</Button>
                    </>
                  )}
                  {validate && st === 'anexado' && (
                    <>
                      <Button variant="primary" onClick={() => send({ type: 'VALIDATE', doc: d.id })}>Validar</Button>
                      <Button variant="outline" onClick={() => send({ type: 'REJECT', doc: d.id })}>Reprovar</Button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}

// ---------- M12 Fechamento ----------
export function Fechamento({ s, send }: ScreenProps) {
  const [confirm, setConfirm] = useState<'submit' | 'close' | null>(null);
  const items = checklist(s.op);
  const allOk = items.every((i) => i.ok);
  const isManager = can('close', s.role);
  return (
    <div data-screen-label="M12 Fechamento" className="flex flex-col gap-3">
      <Panel label="Checklist de fechamento">
        <div className="flex items-center justify-between gap-2">
          <SectionLabel>Checklist</SectionLabel>
          <Sim />
        </div>
        <ul className="flex flex-col">
          {items.map((i) => (
            <li key={i.id} className={cn(TOUCH_ROW, 'flex items-center justify-between gap-2 border-b border-line last:border-b-0')}>
              <StatusPill state={i.ok ? 'concluida' : 'pendente'} label={i.ok ? 'ok' : 'falta'} />
              <span className="flex-1 text-cta">{i.label}</span>
              {!i.ok && <Button variant="ghost" onClick={() => send({ type: 'GO', screen: i.to })}>Ir</Button>}
            </li>
          ))}
        </ul>
        <p role="status" className="text-cta text-muted">
          {s.op.closed
            ? 'Operação fechada. Só leitura, com registro de auditoria.'
            : s.op.protocol
              ? `Protocolo ${s.op.protocol} (simulado). Falta encerrar (S17).`
              : allOk ? 'Tudo pronto para submeter.' : 'Complete os itens para submeter.'}
        </p>
      </Panel>
      {!s.op.closed && !s.op.protocol && (
        <Button size="lg" fullWidth disabled={!isManager || !allOk || s.op.done !== 15} onClick={() => setConfirm('submit')}>Submeter certificados (S16)</Button>
      )}
      {!s.op.closed && s.op.protocol && (
        <Button size="lg" fullWidth disabled={!isManager} onClick={() => setConfirm('close')}>Encerrar operação (S17)</Button>
      )}
      {!isManager && <p className="text-label text-muted">Só Felipe submete e encerra.</p>}
      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title="Confirmação"
        closeLabel="Cancelar"
      >
        <div className="flex flex-col gap-3">
          <p className="text-cta">
            {confirm === 'submit'
              ? 'D1 via SIGOR-MTR/CETESB com o volume POS, D2, D3 e D4. Envio SIMULADO.'
              : 'A operação fica só leitura. Esta ação fica no registro de auditoria.'}
          </p>
          <Button
            size="lg"
            fullWidth
            onClick={() => { send({ type: confirm === 'submit' ? 'SUBMIT' : 'CLOSE' }); setConfirm(null); }}
          >
            {confirm === 'submit' ? 'Submeter' : 'Encerrar'}
          </Button>
          <Button variant="outline" fullWidth onClick={() => setConfirm(null)}>Cancelar</Button>
        </div>
      </Dialog>
    </div>
  );
}
