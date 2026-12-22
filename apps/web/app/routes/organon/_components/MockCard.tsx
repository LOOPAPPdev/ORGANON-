import type { ReactNode } from 'react';
import { Card, cn, Text } from '@organon/ui';
import { G, MockupStage } from '../../polis/_components/landing/mockups';

/** Moldura de capa: fundo em gradiente (ou arte) com a cena centrada, que pode sangrar embaixo. */
export function MockCover({ size = 'card', art, className, children }: { size?: 'card' | 'cover'; art?: ReactNode; className?: string; children: ReactNode }) {
  const d = G.course[size];
  return (
    <div className={cn('relative isolate overflow-hidden', !art && 'bg-gradient-panel', className)}>
      {art}
      <MockupStage designW={d.w} designH={d.h} zoom={d.zoom} srLabel="" lang="pt-BR">{children}</MockupStage>
    </div>
  );
}

/** Card com cena web3 na capa. O texto do card já diz o que a cena mostra: a cena é decorativa. */
export function MockCard({ title, text, mock }: { title: string; text: string; mock: ReactNode }) {
  return (
    <Card className="flex h-full flex-col">
      <MockCover className="border-b border-line">{mock}</MockCover>
      <div className="flex flex-col gap-2 p-[var(--density-card-pad)]">
        <h3 className="text-title">{title}</h3>
        <Text>{text}</Text>
      </div>
    </Card>
  );
}

export function MockCards({ cards, mocks, className }: { cards: readonly { title: string; text: string }[]; mocks: readonly ReactNode[]; className: string }) {
  return (
    <ul className={cn('grid gap-[var(--grid-gutter)]', className)}>
      {cards.map((c, i) => <li key={c.title}><MockCard title={c.title} text={c.text} mock={mocks[i]} /></li>)}
    </ul>
  );
}
