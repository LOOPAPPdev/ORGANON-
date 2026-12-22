import { useEffect, useRef, type ReactNode } from 'react';
import { cn, Container, Heading, Section, Text } from '@organon/ui';
import { a11y } from '../content/pt-BR';

/** Escopos de tema da landing (`@organon/design-system/organon.css`). */
export const THEME = { light: 'organon', navy: 'organon-navy' } as const;
export const FORM_ID = 'solicitar';

/**
 * Entrada de seção: opacidade e subida, uma vez (`[data-reveal]` no DS). O HTML nasce visível;
 * só o que está abaixo da dobra é escondido depois de hidratar. Sem JS, nada some.
 */
export function Appear({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.reveal = 'pending';
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      el.dataset.reveal = 'in';
      io.disconnect();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => { io.disconnect(); el.dataset.reveal = 'in'; };
  }, []);
  return <div ref={ref} data-reveal="" className={className}>{children}</div>;
}

export interface BandProps {
  id: string;
  title: string;
  text?: string;
  /** Marca de nota de rodapé depois do parágrafo. */
  note?: number;
  tone?: 'default' | 'subtle' | 'navy';
  children: ReactNode;
}

/** Faixa da página: um H2, um parágrafo e uma prova visual. */
export function Band({ id, title, text, note, tone = 'default', children }: BandProps) {
  const navy = tone === 'navy';
  return (
    <Section id={id} tone={tone === 'subtle' ? 'subtle' : 'default'} labelledBy={`${id}-titulo`} data-theme={navy ? THEME.navy : undefined} className={cn(navy && 'dot-stage')}>
      <Container className="flex flex-col gap-12">
        <Appear className="flex max-w-3xl flex-col gap-4">
          <Heading id={`${id}-titulo`} level={2} size="h1">{title}</Heading>
          {text && <Lead note={note}>{text}</Lead>}
        </Appear>
        {children}
      </Container>
    </Section>
  );
}

export function Lead({ children, note, className }: { children: string; note?: number; className?: string }) {
  return (
    <div className={cn('max-w-[62ch]', className)}>
      <Text variant="body-lg" as="span">{children}</Text>
      {note !== undefined && <NoteRef n={note} />}
    </div>
  );
}

export function NoteRef({ n }: { n: number }) {
  return (
    <sup>
      <a href={`#nota-${n}`} aria-label={a11y.note(n)} className="rounded-field px-1.5 py-3 font-mono text-label text-action underline underline-offset-2">{n}</a>
    </sup>
  );
}

/** Linha de texto fictícia dos mockups: só forma, sem frase inventada. */
export function Bar({ w = 'full', tone = 'field', className }: { w?: 'full' | '3/4' | '2/3' | '1/2' | '1/3'; tone?: 'field' | 'action' | 'success'; className?: string }) {
  const W = { full: 'w-full', '3/4': 'w-3/4', '2/3': 'w-2/3', '1/2': 'w-1/2', '1/3': 'w-1/3' } as const;
  const T = { field: 'bg-line-strong', action: 'bg-viz-3', success: 'bg-success' } as const;
  return <span aria-hidden className={cn('block h-1.5 rounded-pill', W[w], T[tone], className)} />;
}
