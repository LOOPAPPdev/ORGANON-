// Telas M03, M04, M06, M08, M09, M10, M11, M13, M14 e M15 do protótipo CLEMA, reskinadas no SOT.
import { useEffect, useState } from 'react';
import { Button, cn, EmptyState, EvidenceTag, Input, StatusPill, Switch, Dialog } from '@organon/ui';
import {
  AI_THINK_S, AI_UNKNOWN, AIQ, AIS, canMore, DRIVER_LABEL, DRIVERS, findVessels, NO_API_SOURCES, OPERATION, OTHER_OPS,
  PHASES, REFRESH_S, roleOf, STEPS, VESSELS, WEATHER,
  type AiAnswer, type DriverKey, type DriverStatus, type OpFilter, type Vessel,
} from '../data';
import { dayKey, isDate, isDateTime, opStatus, parseMeasure, phaseOfDone, progress } from './state';
import { Alert, NavRow, Panel, Progress, SectionLabel, Sim, TOUCH, TOUCH_ROW } from './parts';
import { Denied, type ScreenProps } from './screens';

// ---------- M03 Nova operação (PRE) ----------
type FormKey = 'agency' | 'terminal' | 'etb' | 'etc' | 'sludge';
const FORM_LABEL: Record<FormKey, string> = { agency: 'Agência', terminal: 'Terminal / berço', etb: 'ETB (dd/mm)', etc: 'ETC (dd/mm)', sludge: 'Sludge previsto (m³)' };

export function NovaOperacao(p: ScreenProps) {
  const { s, send } = p;
  const [q, setQ] = useState('');
  const [vessel, setVessel] = useState<Vessel | null>(null);
  const [f, setF] = useState<Record<FormKey, string>>({ agency: '', terminal: '', etb: '', etc: '', sludge: '' });
  const [err, setErr] = useState<Partial<Record<FormKey | 'vessel', string>>>({});
  if (!canMore('nova', s.role)) return <Denied {...p} />;
  const matches = vessel ? [] : findVessels(q);
  const pick = (v: Vessel) => { setVessel(v); setQ(v.name); setF((x) => ({ ...x, agency: v.agency, terminal: v.terminal })); };
  const submit = () => {
    const e: typeof err = {};
    if (!vessel && q.trim().length < 3) e.vessel = 'Informe o navio (nome ou IMO, 3+ caracteres).';
    if (!isDate(f.etb)) e.etb = 'Use dd/mm.';
    if (!isDate(f.etc)) e.etc = 'Use dd/mm.';
    else if (isDate(f.etb) && dayKey(f.etc) < dayKey(f.etb)) e.etc = 'ETC deve ser igual ou depois do ETB.';
    const sludge = parseMeasure(f.sludge);
    if (sludge === null) e.sludge = 'Informe um número maior que zero.';
    if (!f.agency.trim()) e.agency = 'Informe a agência.';
    if (!f.terminal.trim()) e.terminal = 'Informe o terminal.';
    setErr(e);
    if (Object.keys(e).length || sludge === null) return;
    send({ type: 'NEW_OP', op: { name: (vessel?.name ?? q).trim().toUpperCase(), imo: vessel?.imo ?? '—', agency: f.agency, terminal: f.terminal, etb: f.etb, etc: f.etc, sludge } });
  };
  return (
    <form data-screen-label="M03 Nova operação" className="flex flex-col gap-3" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <Panel label="Navio">
        <div className="flex items-center justify-between gap-2"><SectionLabel>Navio</SectionLabel><Sim /></div>
        <Input label="Buscar navio (nome ou IMO)" placeholder="ex.: STAR" value={q} error={err.vessel}
          onChange={(e) => { setQ(e.target.value); setVessel(null); }} />
        {matches.length > 0 && (
          <ul aria-label="Navios encontrados" className="flex flex-col">
            {matches.map((v) => (
              <li key={v.imo}>
                <button type="button" onClick={() => pick(v)} className={cn(TOUCH_ROW, 'flex w-full items-center gap-2 border-b border-line text-left last:border-b-0 hover:bg-field')}>
                  <span className="flex flex-1 flex-col">
                    <span className="text-cta font-[var(--weight-title)]">{v.name}</span>
                    <span className="text-label text-muted">IMO {v.imo} · {v.agency}</span>
                  </span>
                  <EvidenceTag kind="extraido" label={`recorrente (${v.times}x)`} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {vessel?.note && <Alert>{vessel.note}</Alert>}
        {vessel?.noSludge && <Alert>Este terminal não permite sludge: registre só garbage.</Alert>}
        {vessel && <Button variant="ghost" onClick={() => send({ type: 'GO', screen: 'cliente' })}>Ver histórico</Button>}
      </Panel>
      <Panel label="Dados da operação">
        {(Object.keys(FORM_LABEL) as FormKey[]).map((k) => (
          <Input key={k} label={FORM_LABEL[k]} value={f[k]} error={err[k]} inputMode={k === 'sludge' ? 'decimal' : undefined}
            placeholder={k === 'etb' || k === 'etc' ? 'dd/mm' : undefined}
            onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} />
        ))}
      </Panel>
      <p aria-live="polite" className="sr-only">{Object.values(err).join(' ')}</p>
      <Button type="submit" size="lg" fullWidth>Abrir operação</Button>
    </form>
  );
}

// ---------- M04 Fluxo ----------
export function Fluxo({ s }: ScreenProps) {
  const cur = phaseOfDone(s.op);
  const [open, setOpen] = useState<number>(cur);
  return (
    <div data-screen-label="M04 Fluxo" className="flex flex-col gap-3">
      <p className="text-cta text-muted">{STEPS.length} etapas em {PHASES.length} fases · processo da CleanSea</p>
      {PHASES.map((name, i) => {
        const ph = i + 1;
        const steps = STEPS.map((st, idx) => ({ ...st, idx })).filter((st) => st.phase === ph);
        const done = steps.filter((st) => st.idx < s.op.done).length;
        const expanded = open === ph;
        return (
          <section key={name} className="rounded-panel border border-line bg-surface">
            <h3>
              <button type="button" aria-expanded={expanded} aria-controls={`fase-${ph}`} onClick={() => setOpen(expanded ? 0 : ph)}
                className={cn(TOUCH_ROW, 'flex w-full items-center gap-3 px-4 text-left')}>
                <span aria-hidden className={cn('grid size-7 place-items-center rounded-pill border text-label tabular', done === steps.length ? 'border-action bg-action text-on-action' : ph === cur ? 'border-action bg-action-soft text-action' : 'border-line text-muted')}>{ph}</span>
                <span className="flex-1 text-cta font-[var(--weight-title)]">{name}</span>
                <span className="text-label text-muted tabular">{done}/{steps.length}</span>
              </button>
            </h3>
            {expanded && (
              <ul id={`fase-${ph}`} className="flex flex-col border-t border-line px-4 py-2">
                {steps.map((st) => {
                  const state = st.idx < s.op.done ? 'concluida' : st.idx === s.op.done ? 'executando' : 'pendente';
                  return (
                    <li key={st.code} className="flex items-center gap-2 border-b border-line py-2 last:border-b-0">
                      <span className="font-mono text-label text-muted">{st.code}</span>
                      <span className="flex flex-1 flex-col">
                        <span className="text-cta">{st.name}</span>
                        <span className="text-label text-muted">{roleOf(st.owner).name}{st.tbd ? ' · ' : ''}{st.tbd && <EvidenceTag kind="inferido" label="A definir" className="align-middle" />}</span>
                      </span>
                      <StatusPill state={state} label={state === 'concluida' ? 'concluída' : state === 'executando' ? 'em curso' : 'pendente'} />
                    </li>
                  );
                })}
                {ph === 2 && (
                  <li className="my-2 rounded-field border border-dashed border-gray p-3 text-cta">
                    <span className="font-[var(--weight-title)]">G-01 · Chegada confirmada?</span> Sim: libera S11. Não: retorna a S07 (retorno inferido, a validar com o cliente).
                  </li>
                )}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

// ---------- M06 Navio ----------
export function Navio({ s, send }: ScreenProps) {
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState<string>(AIS.updated);
  const [eta, setEta] = useState('');
  const [etaErr, setEtaErr] = useState<string | undefined>();
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => { setLoading(false); setUpdated('14/11 · agora'); }, REFRESH_S * 1000);
    return () => clearTimeout(t);
  }, [loading]);
  const refresh = () => {
    if (s.offline) { setNotice(`Sem sinal. Última atualização: ${updated}.`); return; }
    setNotice(null);
    setLoading(true);
  };
  const weather = s.weatherDelay ? WEATHER.delay : WEATHER.normal;
  return (
    <div data-screen-label="M06 Navio" className="flex flex-col gap-3">
      <Panel label="Posição do navio">
        <div className="flex items-center justify-between gap-2">
          <SectionLabel>AIS · {OPERATION.name}</SectionLabel>
          <span className="flex gap-1"><EvidenceTag kind="inferido" label="ESTIMATIVA" /><Sim /></span>
        </div>
        <p className="text-label text-muted">ETA</p>
        <p className="text-h3 tabular">{s.eta?.v ?? AIS.eta}</p>
        <p className="text-cta">{AIS.position} · {AIS.speed}</p>
        <p className="text-label text-muted">{s.eta ? `ETA manual por ${s.eta.who}` : `Atualizado ${updated}`}</p>
        <Button variant="secondary" loading={loading} onClick={refresh}>Atualizar</Button>
        {notice && <p role="status" className="text-label text-muted">{notice}</p>}
      </Panel>
      <Panel label="Clima">
        <div className="flex items-center justify-between gap-2"><SectionLabel>Clima no berço</SectionLabel><Sim /></div>
        <dl className="grid grid-cols-4 gap-2">
          {weather.map(([k, v]) => (
            <div key={k} className="flex flex-col rounded-field bg-field p-2">
              <dt className="text-label text-muted">{k}</dt>
              <dd className="text-cta font-[var(--weight-title)] tabular">{v}</dd>
            </div>
          ))}
        </dl>
        <Switch label="Atraso por clima (simulação)" checked={s.weatherDelay} stateLabels={['ligado', 'desligado']} onCheckedChange={(v) => send({ type: 'SET_WEATHER_DELAY', delay: v })} />
        {s.weatherDelay && !s.rescheduled && (
          <Alert action={<Button variant="outline" onClick={() => setConfirm(true)}>Reprogramar</Button>}>Frente fria: rajadas acima do limite operacional.</Alert>
        )}
        {s.rescheduled && <StatusPill state="bloqueada" label="Reprogramada · motoristas a reconfirmar" />}
      </Panel>
      <Panel label="Fontes sem API">
        <SectionLabel>Fontes sem API</SectionLabel>
        {NO_API_SOURCES.map((src) => (
          <NavRow key={src} title={src} detail="Abre fora do app" onClick={() => setNotice(`${src} abre fora do app. No protótipo, sem navegação externa.`)} />
        ))}
      </Panel>
      {canMore('eta', s.role) && (
        <Panel label="ETA manual">
          <form className="flex flex-col gap-3" noValidate onSubmit={(e) => { e.preventDefault(); if (!isDateTime(eta)) { setEtaErr('Use dd/mm hh:mm.'); return; } setEtaErr(undefined); setEta(''); send({ type: 'SET_ETA', value: eta.trim() }); }}>
            <Input label="ETA manual" placeholder="dd/mm hh:mm" value={eta} error={etaErr} onChange={(e) => setEta(e.target.value)} />
            <Button type="submit" variant="secondary">Lançar ETA</Button>
          </form>
        </Panel>
      )}
      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Confirmação" closeLabel="Cancelar">
        <div className="flex flex-col gap-3">
          <p className="text-cta">A operação fica reprogramada e os motoristas convocados passam a “a reconfirmar”.</p>
          <Button size="lg" fullWidth onClick={() => { send({ type: 'RESCHEDULE' }); setConfirm(false); }}>Reprogramar</Button>
          <Button variant="outline" fullWidth onClick={() => setConfirm(false)}>Cancelar</Button>
        </div>
      </Dialog>
    </div>
  );
}

// ---------- M08 Chat ----------
export function Chat({ s, send }: ScreenProps) {
  const [text, setText] = useState('');
  const me = s.role ? roleOf(s.role).name : '';
  return (
    <div data-screen-label="M08 Chat" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2"><SectionLabel>Equipe · {OPERATION.name}</SectionLabel><Sim /></div>
      <ol aria-label="Mensagens" className="flex flex-col gap-2">
        {s.messages.map((m, i) => {
          const own = m.who === me;
          return (
            <li key={`${m.when}-${i}`} className={cn('flex max-w-[85%] flex-col gap-1 rounded-panel border border-line p-3', own ? 'self-end bg-action-soft' : 'self-start bg-surface')}>
              <span className="text-label text-muted">{m.who} · {m.role} · {m.when}</span>
              <span className="text-cta">{m.text}</span>
              {m.pending && <span className="text-label text-muted">pendente de envio</span>}
            </li>
          );
        })}
      </ol>
      <form className="sticky bottom-0 flex items-end gap-2 bg-bg py-2" onSubmit={(e) => { e.preventDefault(); send({ type: 'SEND_MESSAGE', text }); setText(''); }}>
        <Input label="Mensagem" hideLabel placeholder="Mensagem" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" disabled={!text.trim()}>Enviar</Button>
      </form>
    </div>
  );
}

// ---------- M09 Ask AI ----------
export function AskAi(p: ScreenProps) {
  const { send } = p;
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [answer, setAnswer] = useState<AiAnswer | null>(null);
  useEffect(() => {
    if (busy === null) return;
    const t = setTimeout(() => {
      const hit = AIQ.find((x) => x.q.toLowerCase() === busy.toLowerCase());
      setAnswer(hit ?? { q: busy, a: AI_UNKNOWN, sources: [] });
      setBusy(null);
    }, AI_THINK_S * 1000);
    return () => clearTimeout(t);
  }, [busy]);
  if (!canMore('ai', p.s.role)) return <Denied {...p} />;
  return (
    <div data-screen-label="M09 Ask AI" className="flex flex-col gap-3">
      <Alert>Só leitura: a IA consulta e cita registros. Não decide nem altera nada.</Alert>
      <div className="flex items-center justify-between gap-2"><SectionLabel>Sugestões</SectionLabel><Sim /></div>
      <ul className="flex flex-col gap-2">
        {AIQ.map((x) => (
          <li key={x.q}><Button variant="secondary" fullWidth className="justify-start" onClick={() => setBusy(x.q)}>{x.q}</Button></li>
        ))}
      </ul>
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { setBusy(q.trim()); setQ(''); } }}>
        <Input label="Pergunta" hideLabel placeholder="Pergunte ao histórico" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button type="submit" disabled={!q.trim()}>Perguntar</Button>
      </form>
      <div aria-live="polite" className="flex flex-col gap-2">
        {busy !== null && <StatusPill state="executando" label="Respondendo…" />}
        {answer && busy === null && (
          <Panel label="Resposta">
            <p className="text-label text-muted">{answer.q}</p>
            <p className="text-body">{answer.a}</p>
            {answer.sources.length > 0 && (
              <div className="flex flex-col gap-2">
                <SectionLabel>Fontes</SectionLabel>
                <div className="flex flex-wrap gap-2">
                  {answer.sources.map((src) => (
                    <button key={src.label} type="button" onClick={() => send({ type: 'GO', screen: src.to })} className={cn(TOUCH, 'rounded-pill bg-action-soft px-3 text-cta text-action')}>{src.label}</button>
                  ))}
                </div>
              </div>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}

// ---------- M10 Mobilização ----------
const DRIVER_STATE: Record<DriverStatus, 'pendente' | 'executando' | 'concluida' | 'erro' | 'bloqueada'> = {
  nao_convocado: 'pendente', aguardando: 'executando', confirmou: 'concluida', recusou: 'erro', reconfirmar: 'bloqueada',
};

export function Mobilizacao(p: ScreenProps) {
  const { s, send } = p;
  const [pick, setPick] = useState<Record<DriverKey, boolean>>({ paulo: true, helio: true });
  const [confirm, setConfirm] = useState(false);
  if (s.role === 'paulo') {
    const st = s.dispatch.paulo;
    return (
      <div data-screen-label="M10 Mobilização" className="flex flex-col gap-3">
        {st === 'nao_convocado' ? (
          <EmptyState title="Sem convocações" description="Quando houver uma operação para você, ela aparece aqui." />
        ) : (
          <Panel label="Convocação">
            <div className="flex items-center justify-between gap-2"><SectionLabel>Convocação</SectionLabel><Sim /></div>
            <p className="text-title">{OPERATION.name} · {OPERATION.date}</p>
            <p className="text-cta text-muted">{OPERATION.terminal} · coleta de sludge</p>
            <StatusPill state={DRIVER_STATE[st]} label={DRIVER_LABEL[st]} />
            {(st === 'aguardando' || st === 'reconfirmar') && (
              <div className="grid grid-cols-2 gap-2">
                <Button size="lg" onClick={() => send({ type: 'DRIVER_RESPOND', ok: true })}>Confirmo</Button>
                <Button size="lg" variant="outline" onClick={() => send({ type: 'DRIVER_RESPOND', ok: false })}>Não posso</Button>
              </div>
            )}
          </Panel>
        )}
      </div>
    );
  }
  if (!canMore('mobView', s.role)) return <Denied {...p} />;
  const chosen = DRIVERS.filter((d) => pick[d.key]).map((d) => d.key);
  const canSend = canMore('dispatch', s.role);
  return (
    <div data-screen-label="M10 Mobilização" className="flex flex-col gap-3">
      <Panel label="Motoristas">
        <div className="flex items-center justify-between gap-2"><SectionLabel>Motoristas</SectionLabel><Sim /></div>
        <ul className="flex flex-col">
          {DRIVERS.map((d) => (
            <li key={d.key} className={cn(TOUCH_ROW, 'flex items-center gap-3 border-b border-line last:border-b-0')}>
              <label className={cn(TOUCH, 'flex flex-1 items-center gap-3 text-cta')}>
                <input type="checkbox" checked={pick[d.key]} disabled={!canSend} onChange={(e) => setPick((x) => ({ ...x, [d.key]: e.target.checked }))} className="size-5 accent-[var(--color-action)]" />
                {d.name}
              </label>
              <StatusPill state={DRIVER_STATE[s.dispatch[d.key]]} label={DRIVER_LABEL[s.dispatch[d.key]]} />
            </li>
          ))}
        </ul>
        {canSend ? (
          <Button disabled={chosen.length === 0} onClick={() => setConfirm(true)}>Enviar convocação</Button>
        ) : <p className="text-label text-muted">Só Felipe envia a convocação.</p>}
      </Panel>
      <Panel label="Deslocamento">
        <SectionLabel>S12 · Deslocar Marcos</SectionLabel>
        <p className="text-cta">Marcos <EvidenceTag kind="inferido" label="A definir" className="ml-1 align-middle" /></p>
      </Panel>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Confirmação" closeLabel="Cancelar">
        <div className="flex flex-col gap-3">
          <p className="text-cta">Convocar {chosen.map((k) => DRIVERS.find((d) => d.key === k)?.name).join(' e ')} para {OPERATION.name}.</p>
          <Button size="lg" fullWidth onClick={() => { send({ type: 'DISPATCH', drivers: chosen }); setConfirm(false); }}>Enviar</Button>
          <Button variant="outline" fullWidth onClick={() => setConfirm(false)}>Cancelar</Button>
        </div>
      </Dialog>
    </div>
  );
}

// ---------- M11 Navios e clientes ----------
export function Clientes({ send }: ScreenProps) {
  const [sel, setSel] = useState<Vessel | null>(null);
  if (sel) {
    return (
      <div data-screen-label="M11 Cliente recorrente" className="flex flex-col gap-3">
        <Panel label="Navio">
          <div className="flex items-center justify-between gap-2"><h2 className="text-title">{sel.name}</h2><EvidenceTag kind="extraido" label={`recorrente (${sel.times}x)`} /></div>
          <p className="text-label text-muted">IMO {sel.imo} · {sel.agency} · {sel.terminal}</p>
          {sel.note && <Alert>{sel.note}</Alert>}
        </Panel>
        <Panel label="Histórico">
          <SectionLabel>Histórico · planilha</SectionLabel>
          <ul className="flex flex-col">
            {sel.history.map(([d, t]) => (
              <li key={d} className="flex gap-3 border-b border-line py-2 text-cta last:border-b-0"><span className="tabular text-muted">{d}</span><span>{t}</span></li>
            ))}
          </ul>
        </Panel>
        <Button variant="outline" onClick={() => setSel(null)}>Todos os navios</Button>
        <Button variant="ghost" onClick={() => send({ type: 'GO', screen: 'nova' })}>Nova operação</Button>
      </div>
    );
  }
  return (
    <div data-screen-label="M11 Navios" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2"><SectionLabel>{VESSELS.length} navios</SectionLabel><Sim /></div>
      <Panel label="Navios">
        {VESSELS.map((v) => (
          <NavRow key={v.imo} title={v.name} detail={`IMO ${v.imo} · ${v.agency} · recorrente (${v.times}x)`} onClick={() => setSel(v)} />
        ))}
      </Panel>
    </div>
  );
}

// ---------- M13 Fila de envio ----------
export function Fila({ s, send }: ScreenProps) {
  return (
    <div data-screen-label="M13 Fila de envio" className="flex flex-col gap-3">
      <p role="status" className="text-cta">{s.offline ? 'Sem sinal. As ações ficam na fila e são enviadas pela ordem.' : 'Com sinal.'}</p>
      {s.queue.length === 0 ? (
        <EmptyState title="Fila vazia" description="Nada pendente de envio." />
      ) : (
        <Panel label="Ações na fila">
          <ol className="flex flex-col">
            {s.queue.map((q, i) => (
              <li key={`${q}-${i}`} className="flex items-center justify-between gap-2 border-b border-line py-2 text-cta last:border-b-0">
                <span><span className="tabular text-muted">{i + 1}. </span>{q}</span>
                <StatusPill state="pendente" label="pendente de envio" />
              </li>
            ))}
          </ol>
        </Panel>
      )}
      <Switch label="Sem sinal (simulação)" checked={s.offline} stateLabels={['ligado', 'desligado']} onCheckedChange={(v) => send({ type: 'SET_OFFLINE', offline: v })} />
    </div>
  );
}

// ---------- M14 Notificações ----------
export function Notificacoes({ s, send }: ScreenProps) {
  useEffect(() => { send({ type: 'SEE_NOTIFICATIONS' }); }, [send, s.notifications.length]);
  return (
    <div data-screen-label="M14 Notificações" className="flex flex-col gap-3">
      {s.notifications.length === 0 ? (
        <EmptyState title="Sem notificações" />
      ) : (
        <Panel label="Notificações">
          <ul className="flex flex-col">
            {s.notifications.map((n, i) => (
              <li key={`${n.text}-${i}`} className="flex gap-3 border-b border-line py-2 text-cta last:border-b-0">
                <span className="shrink-0 text-label text-muted tabular">{n.when}</span><span>{n.text}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

// ---------- M15 Operações ----------
const FILTERS: readonly { id: OpFilter; label: string }[] = [
  { id: 'todas', label: 'Todas' }, { id: 'ativas', label: 'Ativas' }, { id: 'fechadas', label: 'Fechadas' },
];

export function Operacoes({ s, send }: ScreenProps) {
  const [filter, setFilter] = useState<OpFilter>('todas');
  const main = { name: OPERATION.name, date: OPERATION.date, terminal: OPERATION.terminal, closed: s.op.closed, main: true };
  const all = [
    main,
    ...s.newOps.map((o) => ({ name: o.name, date: o.etb, terminal: o.terminal, closed: false, main: false })),
    ...OTHER_OPS.map((o) => ({ ...o, main: false })),
  ];
  const list = all.filter((o) => filter === 'todas' || (filter === 'fechadas') === o.closed);
  return (
    <div data-screen-label="M15 Operações" className="flex flex-col gap-3">
      <div role="group" aria-label="Filtro" className="flex gap-1">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
            className={cn(TOUCH, 'rounded-pill px-4 text-cta', filter === f.id ? 'bg-action-soft text-action' : 'bg-field text-muted')}>{f.label}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState title="Nenhuma operação" description="Nenhuma operação neste filtro." />
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((o) => (
            <li key={`${o.name}-${o.date}`}>
              <Panel label={o.name}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-title">{o.name}</p>
                  <StatusPill state={o.closed ? 'concluida' : 'executando'} label={o.closed ? 'Fechada' : o.main ? opStatus(s.op).label : 'Aberta · S05'} />
                </div>
                <p className="text-label text-muted">{o.date} · {o.terminal}</p>
                {o.main && <Progress value={progress(s.op)} label={`Progresso ${o.name}`} />}
                {o.main && <Button variant="outline" onClick={() => send({ type: 'GO', screen: 'op' })}>Abrir operação</Button>}
                {!o.main && !o.closed && <Sim />}
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

