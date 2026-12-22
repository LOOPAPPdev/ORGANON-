import type { ReactNode } from 'react';
import { cn, Container, Heading, Reveal, Text } from '@organon/ui';
import { G, MockupStage } from '../mockups';

export interface FeatureRowProps {
  /** Id do título (aria-labelledby da seção). */
  id: string;
  sectionId?: string;
  title: string;
  body?: string;
  /** Lado do mockup a partir de 768px. No celular o texto vem sempre primeiro. */
  mockLeft?: boolean;
  tone?: 'bg' | 'subtle' | 'dark';
  srMockup: string;
  /** Tamanho de design do mockup. Padrão: cena 500×474, zoom 1.2. */
  design?: { w: number; h: number; zoom: number };
  lang?: string;
  mock: ReactNode;
  children?: ReactNode;
}

const TONE = { bg: 'bg-bg', subtle: 'bg-bg-subtle', dark: 'bg-bg text-text' } as const;

/** FeatureRow Muse: texto ⟷ mockup, uma ideia por linha. `dark` usa os tokens do tema escuro só nesta seção. */
export function FeatureRow({ id, sectionId, title, body, mockLeft = false, tone = 'bg', srMockup, design = G.scene, lang, mock, children }: FeatureRowProps) {
  return (
    <section id={sectionId} aria-labelledby={id} data-theme={tone === 'dark' ? 'dark' : undefined} className={cn('flex items-center py-16 lg:min-h-[var(--feature-row-h)] lg:py-0', TONE[tone])}>
      <Container size="site" className="grid items-center gap-10 md:grid-cols-2 md:gap-[var(--gap-split)]">
        <Reveal className={cn('flex flex-col gap-4', mockLeft && 'md:order-2')}>
          <Heading id={id} level={2} size="h2" className="max-w-[36rem] leading-[1.3]">{title}</Heading>
          {body && <Text variant="body-lg" limit="splitBody" className="max-w-[38rem]">{body}</Text>}
          {children}
        </Reveal>
        <Reveal delay={0.08} y={24} className={cn('flex justify-center', mockLeft && 'md:order-1')}>
          <div className="w-full">
            <MockupStage zoom={design.zoom} designW={design.w} designH={design.h} srLabel={srMockup} lang={lang}>{mock}</MockupStage>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
