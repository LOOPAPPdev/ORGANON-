// /apresentacao/roteiro — roteiro do apresentador (comportamento do `roteiro.html` do Worker clema).
import { useEffect, useState } from 'react';
import { Button, cn } from '@organon/ui';
import { ACTS, CLOSING, DECISIONS, DEMO, OPENING, OPENING_MIN, pageMeta, PREP, QA_MIN, RISKS, STEPS, PHASES, ROLES } from './data';
import { Sim, TOUCH } from './prototype/parts';

export const meta = () => pageMeta('Roteiro do apresentador');

const STORE = 'organon-apresentacao-roteiro';

/** Cor por ato (rampa do SOT, sem novos matizes); texto com contraste AA sobre cada fundo. */
const ACT_TONE = ['bg-ink text-bg', 'bg-action text-on-action', 'bg-viz-3 text-text', 'bg-viz-4 text-text'] as const;
/** Largura proporcional sem style=: grow = minutos (classes estáticas para o Tailwind). */
const GROW: Record<number, string> = { 1: 'grow', 2: 'grow-2', 3: 'grow-3', 4: 'grow-4', 5: 'grow-5', 6: 'grow-6' };

const actIndex = (n: number) => ACTS.findIndex((a) => n >= a.from && n <= a.to);

export default function Roteiro() {
  const [done, setDone] = useState<Record<number, boolean>>({});
  useEffect(() => {
    try { setDone(JSON.parse(window.localStorage.getItem(STORE) ?? '{}') as Record<number, boolean>); } catch { /* sem armazenamento */ }
  }, []);
  const toggle = (i: number, v: boolean) => {
    const next = { ...done, [i]: v };
    setDone(next);
    try { window.localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* sem armazenamento */ }
  };

  const demoMin = DEMO.reduce((a, s) => a + s.minutes, 0);
  const total = OPENING_MIN + demoMin + QA_MIN;
  const segments = [
    { label: 'Início', m: OPENING_MIN, tone: 'bg-field text-text' },
    ...DEMO.map((s, i) => ({ label: String(i + 1), m: s.minutes, tone: ACT_TONE[actIndex(i + 1)] ?? 'bg-field text-text' })),
    { label: 'Q&A', m: QA_MIN, tone: 'bg-field text-text' },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[var(--container)] flex-col gap-8 px-[var(--gutter)] py-6">
      <nav aria-label="Atalhos" className="flex flex-wrap gap-2">
        <Button href="/apresentacao">Iniciar apresentação guiada</Button>
        <Button variant="outline" href="/apresentacao/app">Protótipo livre</Button>
      </nav>

      <header className="flex flex-col gap-3">
        <h1 className="text-h3">CleanSea: a operação inteira em 12 etapas</h1>
        <p className="text-body text-muted">
          Roteiro do apresentador. Uma operação de navio (ANADOLU S) conduz a história: do painel ao fechamento, mudando de papel quando o fluxo exige.
        </p>
        <p className="text-body">Objetivo da reunião: o cliente reconhece o seu processo no app e valida as decisões em aberto.</p>
        <ul className="flex flex-wrap gap-2 text-cta" aria-label="Resumo">
          <li className="rounded-pill bg-field px-3 py-1 tabular">{total} min no total</li>
          <li className="rounded-pill bg-field px-3 py-1 tabular">{demoMin} min de demo</li>
          <li className="rounded-pill bg-field px-3 py-1 tabular">{ROLES.length} papéis</li>
          <li className="rounded-pill bg-field px-3 py-1 tabular">{STEPS.length} etapas BPMN · {PHASES.length} fases</li>
          <li><Sim /></li>
        </ul>
      </header>

      <section aria-labelledby="tl-title" className="flex flex-col gap-3">
        <h2 id="tl-title" className="text-title">Linha do tempo</h2>
        <div role="img" aria-label={`Linha do tempo: ${segments.map((s) => `${s.label} ${s.m} min`).join(', ')}`} className="flex h-10 w-full overflow-hidden rounded-field">
          {segments.map((g) => (
            <span key={g.label} title={`${g.label}: ${g.m} min`} className={cn('flex basis-0 items-center justify-center text-label tabular', GROW[g.m] ?? 'grow', g.tone)}>{g.label}</span>
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-label text-muted">
          {ACTS.map((a, i) => (
            <li key={a.title} className="flex items-center gap-2">
              <span aria-hidden className={cn('size-3 rounded-hair', ACT_TONE[i])} />
              {a.title}: {DEMO.slice(a.from - 1, a.to).reduce((x, s) => x + s.minutes, 0)} min
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="steps-title" className="flex flex-col gap-3">
        <h2 id="steps-title" className="text-title">As 12 etapas</h2>
        <p className="text-cta text-muted">A apresentação guiada executa estas 12 etapas sozinha. Marque cada etapa ao concluir.</p>
        <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {DEMO.map((s, i) => (
            <li key={s.title} id={`e${i + 1}`} className={cn('flex flex-col gap-3 rounded-panel border p-4', done[i] ? 'border-action bg-action-soft' : 'border-line bg-surface')}>
              <div className="flex items-center gap-3">
                <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-pill text-cta tabular', ACT_TONE[actIndex(i + 1)])}>{i + 1}</span>
                <h3 className="flex flex-1 flex-col text-body font-[var(--weight-title)]">
                  {s.title}
                  <span className="text-label text-muted">{s.screens} · {s.minutes} min</span>
                </h3>
                <span className="rounded-pill bg-field px-3 py-1 text-label">{s.who}</span>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-cta">
                <dt className="text-muted">Mostrar</dt><dd>{s.show}</dd>
                <dt className="text-muted">Mensagem</dt><dd className="font-[var(--weight-title)]">{s.key}</dd>
              </dl>
              <p className="text-cta"><span className="font-[var(--weight-title)]">Perguntar:</span> {s.ask}</p>
              <label className={cn(TOUCH, 'flex items-center gap-2 text-cta')}>
                <input type="checkbox" checked={!!done[i]} onChange={(e) => toggle(i, e.target.checked)} className="size-5 accent-[var(--color-action)]" />
                Etapa apresentada
              </label>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="prep-title" className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h2 id="prep-title" className="text-title">Preparação (30 min antes)</h2>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-cta">{PREP.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-title">Abertura ({OPENING_MIN} min): o que dizer</h2>
          <dl className="flex flex-col gap-1 text-cta">
            {OPENING.map(([k, v]) => <div key={k}><dt className="inline font-[var(--weight-title)]">{k}. </dt><dd className="inline">{v}</dd></div>)}
          </dl>
        </div>
      </section>

      <section aria-labelledby="dec-title" className="flex flex-col gap-2">
        <h2 id="dec-title" className="text-title">Decisões a recolher do cliente</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-cta">
            <thead className="text-label text-muted">
              <tr>{['Tema', 'Estado no protótipo', 'Pergunta', 'Etapa'].map((h) => <th key={h} scope="col" className="py-2 pr-3 text-left font-[var(--weight-title)]">{h}</th>)}</tr>
            </thead>
            <tbody>
              {DECISIONS.map(([a, b, c, d]) => (
                <tr key={a} className="border-t border-line">
                  <td className="py-2 pr-3">{a}</td>
                  <td className="pr-3"><span className="rounded-pill bg-field px-2 py-0.5 text-label">{b}</span></td>
                  <td className="pr-3">{c}</td>
                  <td className="tabular">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="risk-title" className="flex flex-col gap-2">
        <h2 id="risk-title" className="text-title">Riscos e respostas prontas</h2>
        <table className="w-full text-cta">
          <thead className="text-label text-muted">
            <tr><th scope="col" className="py-2 pr-3 text-left font-[var(--weight-title)]">Se acontecer</th><th scope="col" className="text-left font-[var(--weight-title)]">Resposta</th></tr>
          </thead>
          <tbody>
            {RISKS.map(([a, b]) => (
              <tr key={a} className="border-t border-line"><td className="py-2 pr-3 font-[var(--weight-title)]">{a}</td><td>{b}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="close-title" className="flex flex-col gap-2">
        <h2 id="close-title" className="text-title">Fechamento ({QA_MIN} min)</h2>
        <p className="text-cta"><span className="font-[var(--weight-title)]">Resumir. </span>{CLOSING.summary}</p>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-cta">{CLOSING.next.map((n) => <li key={n}>{n}</li>)}</ul>
      </section>

      <p className="text-label text-muted">
        Fonte: protótipo do handoff CleanSea (ABAP, cliente prj-01-cleansea), refeito no SOT do ORGANON. Tempos são recomendação. As perguntas são premissas a validar, não decisões.
      </p>
    </div>
  );
}
