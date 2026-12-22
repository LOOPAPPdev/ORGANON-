import { useState } from 'react';
import { Check, Circle, CornerUpLeft, FileText, Folder, ListChecks, Mail, ScrollText, Sparkles, UserRound } from 'lucide-react';
import { Button, Card, cn, IconTile } from '@organon/ui';
import { a11y, processCopy, workspace as copy } from '../content/pt-BR';
import { track } from '../lib/analytics';
import { Appear, Band, Bar } from './shared';

type Review = 'pendente' | 'aprovado' | 'devolvido';
/** Rótulos do estado: palavras já usadas na tabela do processo. */
const STATUS: Record<Review, string> = {
  pendente: processCopy.nodes.proposto[2],
  aprovado: processCopy.nodes.proposto[3],
  devolvido: processCopy.steps[2].human,
};
const CARD_ICONS = [ScrollText, Sparkles, Folder, UserRound] as const;
const PANEL_ICONS = [ScrollText, Sparkles, ListChecks] as const;
/** Mobile: o rascunho vem primeiro e a próxima tela aparece na borda, para indicar o carrossel. */
const PANE = 'w-11/12 shrink-0 snap-center lg:order-none lg:w-auto lg:shrink';

/** S06: ambiente fictício. A pessoa aprova ou devolve o rascunho. No mobile, três telas com scroll-snap. */
export function Workspace() {
  const [review, setReview] = useState<Review>('pendente');
  const [open, setOpen] = useState(0);
  const act = (r: Review) => { setReview(r); track('implementation_demo_interaction', r); };

  return (
    <Band id="ambiente" tone="navy" title={copy.title} text={copy.text} note={2}>
      <Appear>
        <Card radius="xl" role="group" aria-label={a11y.workspace} className="glass h-[var(--workspace-h)] shadow-overlay">
          <div className="flex h-full snap-x snap-mandatory overflow-x-auto lg:grid lg:grid-cols-12 lg:overflow-hidden">
            <div className={cn(PANE, 'order-2 flex flex-col gap-2 border-r border-line p-5 lg:col-span-3')}>
              <p className="py-2 font-mono text-label text-muted">{copy.mock.projects}</p>
              {(['3/4', 'full', '1/2', '2/3'] as const).map((w, i) => (
                <span key={w} aria-hidden={i > 0} className={cn('flex min-h-[var(--hit-min)] items-center gap-3 rounded-field px-3', i === 0 && 'bg-action-soft text-action')}>
                  <Folder aria-hidden className={cn('size-4 shrink-0', i > 0 && 'text-muted')} />
                  {i === 0 ? <span className="text-cta">{processCopy.modes.proposto}</span> : <Bar w={w} />}
                </span>
              ))}
              <span aria-hidden className="mt-auto flex flex-col gap-3 rounded-panel border border-line bg-field p-4">
                {(['2/3', 'full', '1/2'] as const).map((w) => (
                  <span key={w} className="flex items-center gap-3"><FileText className="size-4 shrink-0 text-muted" /><Bar w={w} /></span>
                ))}
              </span>
            </div>

            <div className={cn(PANE, 'order-1 flex flex-col lg:col-span-6')}>
              <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-hidden p-5">
                <div className="flex max-w-[85%] items-start gap-3 self-end rounded-panel bg-action-soft p-4">
                  <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-action" />
                  <p className="text-cta">{processCopy.steps[2].ai}</p>
                </div>
                <div className={cn('flex min-h-0 flex-1 flex-col gap-4 rounded-panel border border-line bg-field p-5', review === 'aprovado' && 'edge-active')}>
                  <p role="status" className={cn('inline-flex items-center gap-2 font-mono text-label', review === 'devolvido' ? 'text-text' : 'text-success')}>
                    {review === 'aprovado' ? <Check aria-hidden className="size-4" /> : review === 'devolvido' ? <CornerUpLeft aria-hidden className="size-4" /> : <UserRound aria-hidden className="size-4" />}
                    {STATUS[review]}
                  </p>
                  <Bar w="1/2" tone={review === 'aprovado' ? 'success' : 'action'} />
                  <Bar /><Bar /><Bar w="3/4" />
                  <span aria-hidden className={cn('flex flex-col gap-3 rounded-field border p-4', review === 'devolvido' ? 'border-dashed border-action' : 'border-line')}><Bar w="1/3" tone="action" /><Bar /><Bar w="2/3" /></span>
                  <Bar /><Bar /><Bar w="1/2" />
                  <span aria-hidden className="mt-auto grid grid-cols-3 gap-3">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="flex flex-col gap-3 rounded-field bg-surface p-3">
                        {review === 'aprovado' || (review === 'pendente' && i === 0) ? <Check className="size-4 text-success" /> : <Circle className="size-4 text-muted" />}
                        <Bar w="3/4" />
                      </span>
                    ))}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-line p-5">
                <Button variant="secondary" className="px-3" aria-pressed={review === 'devolvido'} onClick={() => act('devolvido')} iconLeft={<CornerUpLeft aria-hidden className="size-4" />}>{copy.mock.reject}</Button>
                <Button className="px-3" aria-pressed={review === 'aprovado'} onClick={() => act('aprovado')} iconLeft={<Check aria-hidden className="size-4" />}>{copy.mock.approve}</Button>
              </div>
            </div>

            <div className={cn(PANE, 'order-3 flex flex-col gap-3 border-l border-line p-5 lg:col-span-3')}>
              {copy.mock.panel.map((p, i) => {
                const Icon = PANEL_ICONS[i]!;
                const on = open === i;
                return (
                  <div key={p} className={cn('rounded-panel border border-line bg-field', on && 'edge-active')}>
                    <button
                      type="button"
                      aria-expanded={on}
                      onClick={() => { setOpen(i); track('implementation_demo_interaction', p); }}
                      className="flex min-h-12 w-full items-center gap-3 rounded-panel px-4 text-left text-cta"
                    >
                      <Icon aria-hidden className="size-4 shrink-0 text-action" />{p}
                    </button>
                    {on && <span aria-hidden className="flex flex-col gap-3 px-4 pb-5 transition-opacity duration-[var(--dur-base)] starting:opacity-0"><Bar /><Bar w="3/4" /><Bar w="1/2" tone={i === 2 ? 'success' : 'action'} /></span>}
                  </div>
                );
              })}
              {/* Trilha de auditoria: cada marco é um registro. */}
              <span aria-hidden className="mt-auto flex flex-col gap-4 rounded-panel border border-line bg-field p-4">
                {(['3/4', 'full', '2/3', '1/2'] as const).map((w, i) => (
                  <span key={w} className="flex items-center gap-3"><span className={cn('size-2.5 shrink-0 rounded-pill', i === 3 && review === 'pendente' ? 'border border-gray' : 'bg-success')} /><Bar w={w} /></span>
                ))}
              </span>
            </div>
          </div>
        </Card>
      </Appear>
      <Appear>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {copy.cards.map((c, i) => (
            <li key={c.title}>
              <Card className="flex h-full flex-col gap-3 p-5">
                <IconTile icon={CARD_ICONS[i]!} />
                <h3 className="text-title">{c.title}</h3>
                <p className="text-body text-muted">{c.text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Appear>
    </Band>
  );
}
