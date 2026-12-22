import { useId, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight, Check, Copy, FileText, Folder, Mail, Pencil, RotateCcw, Search, Shield, Sheet, type LucideIcon } from 'lucide-react';
import { cn } from '@organon/ui';
import { ChainGrid, InboxCard, type InboxCopy } from './collection';
import { ART, G } from './geometry';
import { at, Bubble, Companion, Composer, GoalMark, IdeasCard, RouteMap, ScreenCard, TypingDots, type GoalsCopy, type Pos } from './scenes';

/**
 * Cenas de card de curso: as mesmas peças das 6 cenas (tela, bolha, compositor, cartões flutuantes) em
 * formato de capa. Coordenadas: G.course. Todo texto entra por prop; nenhuma cena traz texto próprio.
 */
const g = G.course;
const CARD: CSSProperties = { position: 'relative', width: g.card.w, height: g.card.h };
const COVER: CSSProperties = { position: 'relative', width: g.cover.w, height: g.cover.h };
const SURFACE = 'bg-surface shadow-float ring-1 ring-line';

/* ---------- Arte de capa ---------- */

/** Ondas de cada capa (viewBox 800×500): [traçado, cor da rampa, opacidade]. */
const WAVES: readonly (readonly (readonly [string, number, number])[])[] = [
  [['M-60 330C160 180 330 420 560 250S820 120 900 160V560H-60Z', 0, 0.9], ['M-60 390C180 260 340 470 590 330S840 230 900 250V560H-60Z', 3, 0.85], ['M-60 440C200 360 380 520 620 400S820 330 900 340V560H-60Z', 1, 0.9]],
  [['M-40 60C200 20 260 260 470 240S760 60 860 120V-60H-40Z', 0, 0.85], ['M-40 480C140 330 300 400 430 300S700 160 860 260V560H-40Z', 3, 0.8], ['M-40 540C190 430 360 520 520 400S760 330 860 360V560H-40Z', 0, 0.75]],
  [['M400 520C330 330 250 130 120 -40H420C460 160 440 340 400 520Z', 0, 0.9], ['M400 520C420 320 520 120 720 -40H860V120C700 220 520 340 400 520Z', 3, 0.8], ['M400 520C540 380 700 300 860 260V560H400Z', 1, 0.9]],
  [['M-60 120C160 220 320 20 520 140S800 300 900 220V-60H-60Z', 3, 0.75], ['M-60 300C160 420 300 220 520 330S800 470 900 400V560H-60Z', 0, 0.9], ['M-60 420C160 500 340 360 540 440S800 540 900 490V560H-60Z', 2, 0.85]],
];

/** Capa abstrata: tecido de luz na rampa azul do SOT. Substitui a foto; cada módulo tem a sua variação. */
export function CourseArt({ seed = 0, className }: { seed?: number; className?: string }) {
  const id = useId();
  const waves = WAVES[seed % WAVES.length]!;
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden className={cn('absolute inset-0 size-full', className)}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={ART[2]} /><stop offset="1" stopColor={ART[1]} /></linearGradient>
        {waves.map(([, c], i) => (
          <linearGradient key={i} id={`${id}w${i}`} x1="0" y1="0" x2="1" y2={i % 2 ? 1 : 0.4}><stop offset="0" stopColor={ART[c]} /><stop offset="1" stopColor={ART[(c + 2) % 4]} /></linearGradient>
        ))}
        <filter id={`${id}f`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect width="800" height="500" fill={`url(#${id}b)`} />
      <g filter={`url(#${id}f)`}>{waves.map(([d, , o], i) => <path key={i} d={d} fill={`url(#${id}w${i})`} opacity={o} />)}</g>
    </svg>
  );
}

/* ---------- Peças ---------- */

function Pane({ p, className, children }: { p: Pos; className?: string; children: ReactNode }) {
  return <div style={at(p)} className={cn('rounded-panel p-3', SURFACE, className)}>{children}</div>;
}
const Title = ({ children }: { children: ReactNode }) => <p className="truncate text-label font-[var(--weight-title)]">{children}</p>;
const Bar = ({ w, on }: { w: number; on?: boolean }) => <span className={cn('block h-1.5 rounded-pill', on ? 'bg-viz-3' : 'bg-field')} style={{ width: `${w}%` }} />;
const Switch = ({ on }: { on: boolean }) => (
  <span className={cn('flex h-4 w-7 items-center rounded-pill p-0.5', on ? 'justify-end bg-action' : 'bg-gray')}><span className="size-3 rounded-pill bg-surface" /></span>
);
/** Etiqueta flutuante com ícone em disco. */
function Tag({ p, icon: Icon, children }: { p: Pos; icon?: LucideIcon; children: ReactNode }) {
  return (
    <span style={at(p)} className={cn('inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-pill pr-3 text-label font-[var(--weight-title)]', Icon ? 'pl-1' : 'pl-3', SURFACE)}>
      {Icon && <span className="flex size-5 items-center justify-center rounded-pill bg-action-soft text-action"><Icon className="size-3" /></span>}
      {children}
    </span>
  );
}

/* ---------- Cards ---------- */

const CHANNEL_ICONS = [Mail, Sheet, Search, Copy, Check, RotateCcw] as const;

/** Canais soltos à esquerda, etapas em ordem à direita. */
export function CardChannels({ channels, title, steps }: { channels: readonly string[]; title: string; steps: readonly string[] }) {
  return (
    <div style={CARD}>
      {channels.map((c, i) => <Tag key={c} p={g.channels[i]!} icon={CHANNEL_ICONS[i]}>{c}</Tag>)}
      <Pane p={g.channelsList}>
        <Title>{title}</Title>
        <ul className="mt-1">
          {steps.map((s, i) => (
            <li key={s} className="flex h-8 items-center gap-2 border-b border-line text-label last:border-0">
              <span className="flex size-5 items-center justify-center rounded-pill bg-action-soft text-action">{i + 1}</span><span className="truncate">{s}</span>
            </li>
          ))}
        </ul>
      </Pane>
    </div>
  );
}

/** Mapa em grade: onde o trabalho para. */
export function CardMap({ title, legend, note }: { title: string; legend: readonly string[]; note: string }) {
  return (
    <div style={CARD}>
      <Pane p={g.map}><Title>{title}</Title><RouteMap legend={legend} /></Pane>
      <Bubble from="user" style={at(g.mapNote)}>{note}</Bubble>
    </div>
  );
}

export function CardIdeas({ d, composer }: { d: GoalsCopy; composer: string }) {
  return <div style={CARD}><IdeasCard d={{ ...d, ideas: d.ideas.slice(0, 2) }} style={at(g.ideas)} /><Composer label={composer} send style={at(g.ideasInput)} /></div>;
}

/** Ficha da pessoa: o companheiro em chamada e as dimensões da função ao redor. */
export function CardPerson({ id, notes }: { id: string; notes: readonly string[] }) {
  return (
    <div style={CARD}>
      <div style={at(g.person)} className={cn('overflow-hidden rounded-[var(--radius-xl)]', SURFACE)}>
        <div className="flex items-end justify-center bg-gradient-panel" style={{ height: g.personHead }}><Companion size={104} id={id} /></div>
        <div className="flex flex-col gap-2.5 p-4"><Bar w={70} on /><Bar w={92} /><Bar w={54} /></div>
      </div>
      {notes.map((n, i) => <Tag key={n} p={g.personNotes[i]!}>{n}</Tag>)}
    </div>
  );
}

/** Três documentos em leque. */
export function CardDocs({ titles }: { titles: readonly [string, string, string] }) {
  return (
    <div style={CARD}>
      {titles.map((t, i) => {
        const d = g.docs[i]!;
        return (
          <div key={t} style={at(d, { transform: `rotate(${d.r}deg)` })} className={cn('flex flex-col gap-2 rounded-panel p-3', SURFACE)}>
            <span className={cn('flex size-8 items-center justify-center rounded-field', i === 2 ? 'bg-action text-on-action' : 'bg-action-soft text-action')}><FileText className="size-4" /></span>
            <span className="line-clamp-2 text-label font-[var(--weight-title)] leading-snug">{t}</span>
            <Bar w={92} /><Bar w={76} on={i === 2} /><Bar w={86} /><Bar w={48} />
          </div>
        );
      })}
    </div>
  );
}

/** Painel de controles: o que fica ligado e o que exige pessoa. */
export function CardControls({ rows }: { rows: readonly { label: string; on: boolean }[] }) {
  return (
    <div style={CARD}>
      <Pane p={g.controls}>
        <span className="mb-1 flex size-8 items-center justify-center rounded-field bg-ink text-on-action"><Shield className="size-4" /></span>
        <ul>{rows.map((r) => <li key={r.label} className="flex h-9 items-center justify-between border-b border-line text-label last:border-0">{r.label}<Switch on={r.on} /></li>)}</ul>
      </Pane>
    </div>
  );
}

/** Editor de instruções com a linha em edição. */
export function CardEditor({ title, note }: { title: string; note: string }) {
  return (
    <div style={CARD}>
      <Pane p={g.editor}>
        <div className="flex items-center gap-2 border-b border-line pb-2"><Pencil className="size-3.5 text-action" /><Title>{title}</Title></div>
        <ol className="mt-2 flex flex-col">
          {[88, 64, 76, 52].map((w, i) => (
            <li key={w} className={cn('flex h-7 items-center gap-3 rounded-field px-2 text-label text-muted', i === 1 && 'bg-action-soft')}><span className="tabular">{i + 1}</span><Bar w={w} on={i === 1} /></li>
          ))}
        </ol>
      </Pane>
      <Bubble from="user" style={at(g.editorNote)}>{note}</Bubble>
    </div>
  );
}

/** Paleta de comandos reutilizáveis. */
export function CardPalette({ query, items }: { query: string; items: readonly string[] }) {
  return (
    <div style={CARD}>
      <Pane p={g.palette} className="p-2">
        <div className="flex h-9 items-center gap-2 border-b border-line px-2 text-label text-muted"><Search className="size-3.5" />{query}</div>
        <ul className="pt-1">
          {items.map((t, i) => (
            <li key={t} className={cn('flex h-9 items-center gap-2.5 rounded-field px-2 text-label', i === 0 && 'bg-action-soft font-[var(--weight-title)] text-action')}>
              <span className={cn('flex size-6 items-center justify-center rounded-field font-mono', i === 0 ? 'bg-action text-on-action' : 'bg-field')}>/</span>
              <span className="flex-1 truncate">{t}</span>{i === 0 && <ArrowRight className="size-3.5" />}
            </li>
          ))}
        </ul>
      </Pane>
    </div>
  );
}

/** Grade de ferramentas da cena 6, em capa. */
export function CardGrid() {
  return <div style={CARD}><div style={at(g.grid, { transform: `scale(${g.grid.s})`, transformOrigin: 'top left' })}><ChainGrid /></div></div>;
}

/** Pedido de revisão: documento, estado e as duas decisões da pessoa. */
export function CardReview({ title, state, allow, deny }: { title: string; state: string; allow: string; deny: string }) {
  return (
    <div style={CARD}>
      <Pane p={g.review} className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-field bg-action-soft text-action"><FileText className="size-4" /></span>
          <span className="flex min-w-0 flex-col leading-tight"><Title>{title}</Title><span className="truncate text-label text-muted">{state}</span></span>
        </div>
        <Bar w={92} /><Bar w={68} />
        <div className="grid grid-cols-2 gap-2">
          <span className="flex h-9 items-center justify-center gap-1 rounded-pill bg-action text-label font-[var(--weight-title)] text-on-action"><Check className="size-3.5" />{allow}</span>
          <span className="flex h-9 items-center justify-center rounded-pill bg-field text-label font-[var(--weight-title)]">{deny}</span>
        </div>
      </Pane>
    </div>
  );
}

/** Agenda das visitas: feitas, atuais e por vir. */
export function CardVisits({ title, total, current, note }: { title: string; total: number; current: readonly number[]; note: string }) {
  const first = Math.min(...current);
  return (
    <div style={CARD}>
      <Pane p={g.visits}>
        <Title>{title}</Title>
        <ul className="mt-3 grid grid-cols-3 gap-2">
          {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
            <li key={n} className={cn('flex h-12 items-center justify-center rounded-field text-cta font-[var(--weight-title)]', current.includes(n) ? 'bg-action text-on-action' : n < first ? 'bg-action-soft text-action' : 'bg-field text-muted')}>
              {n < first ? <Check className="size-4" /> : n}
            </li>
          ))}
        </ul>
      </Pane>
      <Bubble style={at(g.visitsNote)}>{note}</Bubble>
    </div>
  );
}

/* ---------- Capas de módulo ---------- */

export function CoverChat({ name, status, agent, user }: { name: string; status: string; agent: string; user: readonly string[] }) {
  return (
    <div style={COVER}>
      <ScreenCard name={name} pos={g.chat.screen} h={g.chat.screen.h} status={status} />
      <Bubble style={at(g.chat.agent)}>{agent}</Bubble>
      {user.map((u, i) => <Bubble key={u} from="user" style={at(g.chat.user[i]!)}>{u}</Bubble>)}
      <TypingDots style={at(g.chat.typing)} />
    </div>
  );
}

/** Janela do projeto: pastas à esquerda, itens configurados à direita. */
export function CoverProject({ title, folders, items }: { title: string; folders: readonly string[]; items: readonly string[] }) {
  return (
    <div style={COVER}>
      <div style={at(g.project)} className={cn('flex overflow-hidden rounded-media', SURFACE)}>
        <div className="flex flex-col gap-1 border-r border-line bg-bg-subtle p-2" style={{ width: g.project.side }}>
          {folders.map((f, i) => <span key={f} className={cn('flex h-8 items-center gap-1.5 rounded-field px-2 text-label', i === 0 ? 'bg-action-soft font-[var(--weight-title)] text-action' : 'text-muted')}><Folder className="size-3 shrink-0" /><span className="truncate">{f}</span></span>)}
        </div>
        <div className="min-w-0 flex-1 p-3">
          <Title>{title}</Title>
          <ul className="mt-1">{items.map((t, i) => <li key={t} className="flex h-10 items-center gap-2 border-b border-line text-label last:border-0"><GoalMark state={i === 0 ? 'active' : 'open'} /><span className="flex-1 truncate">{t}</span><Switch on={i < 3} /></li>)}</ul>
        </div>
      </div>
    </div>
  );
}

export function CoverInbox({ d, note }: { d: InboxCopy; note: string }) {
  return (
    <div style={COVER}>
      <div style={at(g.inbox)}><InboxCard d={d} className="shadow-float" /></div>
      <Tag p={g.inboxNote} icon={Check}>{note}</Tag>
    </div>
  );
}
