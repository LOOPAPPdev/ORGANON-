// /apresentacao — demonstração guiada em 12 passos (comportamento do `apresentacao.html` do Worker clema).
// Diferença registrada: o original clicava no protótipo dentro de um iframe; aqui cada passo é declarativo
// (tela + papel + estado simulado em `data.ts`) e o protótipo é remontado no passo. Teclado: espaço, ←, →.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button, cn } from '@organon/ui';
import { DEMO, pageMeta, READ, readSeconds, SPEEDS } from './data';
import { Prototype } from './prototype/Prototype';
import { Icon } from './prototype/icons';
import { Sim, TOUCH } from './prototype/parts';

export const meta = () => pageMeta('Apresentação guiada');

const TOTAL = DEMO.length;

function speak(text: string, speed: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pt-BR';
  u.rate = Math.min(1.6, speed);
  window.speechSynthesis.speak(u);
}

export default function Guiada() {
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [cur, setCur] = useState(0);
  const [beat, setBeat] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [voice, setVoice] = useState(false);
  const [meeting, setMeeting] = useState(false);

  const step = DEMO[cur] ?? DEMO[0]!;
  const caption = step.beats[beat] ?? step.beats[step.beats.length - 1] ?? '';

  const goto = useCallback((i: number) => {
    if (i < 0) i = 0;
    if (i >= TOTAL) { setEnded(true); setPaused(true); return; }
    setEnded(false);
    setCur(i);
    setBeat(0);
  }, []);

  const start = () => {
    setStarted(true);
    setPaused(false);
    const h = typeof window !== 'undefined' ? Number.parseInt(window.location.hash.slice(1), 10) : Number.NaN;
    goto(h >= 1 && h <= TOTAL ? h - 1 : 0);
  };

  // Auto-play: cada legenda fica o tempo de leitura (÷ velocidade); no fim do passo, avança.
  useEffect(() => {
    if (!started || paused || ended) return;
    const last = beat >= step.beats.length - 1;
    const secs = (readSeconds(caption) + (last ? READ.betweenStepsS : 0)) / speed;
    const t = setTimeout(() => {
      if (!last) { setBeat((b) => b + 1); return; }
      if (meeting && cur < TOTAL - 1) { setPaused(true); goto(cur + 1); return; }
      goto(cur + 1);
    }, secs * 1000);
    return () => clearTimeout(t);
  }, [started, paused, ended, beat, cur, step, caption, speed, meeting, goto]);

  useEffect(() => { if (started && voice && !paused) speak(caption, speed); }, [started, voice, paused, caption, speed]);

  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest('select, input, textarea')) return;
      if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goto(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goto(beat > 0 ? cur : cur - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, cur, beat, goto]);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2">
        <span aria-hidden className="grid size-10 place-items-center rounded-field bg-action text-cta text-on-action">C</span>
        <div className="flex min-w-0 flex-col">
          <span className="text-cta font-[var(--weight-title)] tracking-[0.04em]">CLEANSEA</span>
          <span className="truncate text-label text-muted">Apresentação guiada do app operacional</span>
        </div>
        <Sim />
        <div className="flex-1" />
        <div role="group" aria-label="Controles da apresentação" className="flex flex-wrap items-center gap-2">
          <Button variant="outline" aria-label="Etapa anterior" title="Etapa anterior (←)" disabled={!started} onClick={() => goto(beat > 0 ? cur : cur - 1)}>
            <Icon name="chevronLeft" />
          </Button>
          <Button
            title="Reproduzir ou pausar (espaço)"
            disabled={!started}
            iconLeft={<Icon name={paused ? 'play' : 'pause'} />}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? 'Reproduzir' : 'Pausar'}
          </Button>
          <Button variant="outline" aria-label="Próxima etapa" title="Próxima etapa (→)" disabled={!started} onClick={() => goto(cur + 1)}>
            <Icon name="chevronRight" />
          </Button>
          <label className="flex items-center gap-2 text-label text-muted">
            Velocidade
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className={cn(TOUCH, 'rounded-pill bg-field px-3 text-cta text-text')}
            >
              {SPEEDS.map((v) => <option key={v} value={v}>{String(v).replace('.', ',')}×</option>)}
            </select>
          </label>
          <Button variant="outline" aria-pressed={voice} onClick={() => setVoice((v) => !v)}>Voz</Button>
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-[auto_1fr] lg:p-6">
        <div className="flex justify-center">
          <Prototype key={`${cur}`} role={step.role} screen={step.screen} op={step.op} offline={step.offline} />
        </div>
        <section aria-live="polite" aria-label="Narração" className="flex max-w-[var(--container-narrow)] flex-col gap-4">
          <p className="text-label uppercase tracking-[0.08em] text-muted">Etapa {cur + 1} de {TOTAL} · {step.act}</p>
          <div className="flex flex-wrap items-center gap-3">
            <span aria-hidden className="grid size-11 place-items-center rounded-pill bg-action text-title text-on-action tabular">{cur + 1}</span>
            <h1 className="text-h3">{step.title}</h1>
            <span className="rounded-pill bg-field px-3 py-1 text-label">Ver como: {step.who}</span>
          </div>
          <ol aria-label="Partes da etapa" className="flex gap-1">
            {step.beats.map((b, i) => (
              <li key={b} aria-current={i === beat ? 'true' : undefined} className={cn('h-1 flex-1 rounded-pill', i <= beat ? 'bg-action' : 'bg-field')}>
                <span className="sr-only">Parte {i + 1}{i <= beat ? ' apresentada' : ''}</span>
              </li>
            ))}
          </ol>
          <p data-testid="caption" className="text-body-lg">{started ? caption : 'Prima “Iniciar apresentação”.'}</p>
          <div className="flex flex-col gap-1 rounded-panel border border-line bg-surface p-4">
            <span className="text-label text-muted">Mensagem-chave</span>
            <span className="text-title">{step.key}</span>
          </div>
          {meeting && (
            <p className="text-cta"><span className="font-[var(--weight-title)]">Pergunta ao cliente:</span> {step.ask}</p>
          )}
        </section>
      </div>

      <footer className="border-t border-line px-4 py-3">
        <nav aria-label="Etapas">
          <ol className="grid grid-cols-6 gap-1 lg:grid-cols-12">
            {DEMO.map((d, i) => (
              <li key={d.title}>
                <button
                  type="button"
                  aria-current={i === cur ? 'step' : undefined}
                  disabled={!started}
                  onClick={() => goto(i)}
                  className={cn(
                    TOUCH,
                    'flex w-full flex-col items-start justify-center rounded-field px-2 text-left text-label',
                    i === cur ? 'bg-action-soft text-action' : i < cur ? 'text-text' : 'text-muted',
                    'disabled:opacity-60',
                  )}
                >
                  <span className="tabular font-[var(--weight-title)]">
                    {i < cur && <span aria-hidden>✓ </span>}
                    <span className="sr-only">Etapa </span>{i + 1}<span className="sr-only">: </span>
                  </span>
                  <span className="w-full truncate">{d.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </footer>

      {!started && (
        <div role="dialog" aria-modal="true" aria-labelledby="intro-title" className="fixed inset-0 z-[var(--z-modal)] grid place-items-center bg-[var(--color-overlay)] p-4">
          <div className="flex max-w-[var(--container-narrow)] flex-col gap-4 rounded-media bg-surface p-6 shadow-overlay">
            <h2 id="intro-title" className="text-h3">Uma operação de navio, do pedido ao certificado</h2>
            <p className="text-body text-muted">
              A apresentação conduz-se sozinha pelas 12 etapas, com os cinco papéis da equipe. A narração explica o que acontece e porquê.
            </p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                ['Visão', 'Etapa 1 · Painel'],
                ['Operação em curso', 'Etapas 2–7 · ANADOLU S'],
                ['Campo', 'Etapas 8–10 · nova operação, sem sinal, chat'],
                ['Inteligência e fechamento', 'Etapas 11–12 · Ask AI e certificados'],
              ].map(([a, b]) => (
                <li key={a} className="flex flex-col rounded-field bg-field p-3 text-cta">
                  <span className="font-[var(--weight-title)]">{a}</span>
                  <span className="text-muted">{b}</span>
                </li>
              ))}
            </ul>
            <label className={cn(TOUCH, 'flex items-center gap-2 text-cta')}>
              <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} className="size-5 accent-[var(--color-action)]" />
              Narração por voz
            </label>
            <label className={cn(TOUCH, 'flex items-center gap-2 text-cta')}>
              <input type="checkbox" checked={meeting} onChange={(e) => setMeeting(e.target.checked)} className="size-5 accent-[var(--color-action)]" />
              Pausar no fim de cada etapa (modo reunião)
            </label>
            <div className="flex flex-wrap gap-2">
              <Button size="lg" onClick={start}>Iniciar apresentação</Button>
              <Button variant="outline" href="/apresentacao/roteiro">Roteiro</Button>
              <Button variant="outline" href="/apresentacao/app">Protótipo livre</Button>
            </div>
            <p className="text-label text-muted">
              Protótipo de design. Dados e integrações SIMULADOS. Não é o app de produção. Teclas: espaço pausa, ← → mudam de etapa.
            </p>
          </div>
        </div>
      )}

      {ended && (
        <div role="dialog" aria-modal="true" aria-labelledby="outro-title" className="fixed inset-0 z-[var(--z-modal)] grid place-items-center bg-[var(--color-overlay)] p-4">
          <div className="flex max-w-[var(--container-narrow)] flex-col gap-4 rounded-media bg-surface p-6 shadow-overlay">
            <h2 id="outro-title" className="text-h3">Uma operação, um só lugar</h2>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-body">
              <li>Medições, documentos, equipe e certificado na mesma operação.</li>
              <li>Funciona sem sinal no cais e envia quando a rede volta.</li>
              <li>Cada papel vê e faz só o que lhe cabe.</li>
              <li>A IA consulta e cita registros. Não decide nem altera.</li>
            </ul>
            <p className="text-cta text-muted">
              Para validar com a CleanSea: matriz de permissões, donos das etapas S03, S05, S08 e S12, retorno do G-01, margem de divergência, unidade de garbage e ordem das integrações.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="lg" onClick={() => { setPaused(false); goto(0); }}>Recomeçar</Button>
              <Link to="/apresentacao/app" className={cn(TOUCH, 'inline-flex items-center rounded-pill px-4 text-cta text-action underline')}>Explorar o protótipo</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
