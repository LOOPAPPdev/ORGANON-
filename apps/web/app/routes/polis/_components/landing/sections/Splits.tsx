import { ChevronRight } from 'lucide-react';
import { LINKS, splits } from '../content/site';
import { FeatureRow } from '../layout/FeatureRow';
import { FEATURE_SCENES } from '../mockups';

/** 6 FeatureRows Muse. Linhas pares: fundo bg, mockup à esquerda. Ímpares: fundo subtle, mockup à direita. */
export function Splits() {
  return (
    <div id="features">
      {splits.blocks.map((b, i) => {
        const Scene = FEATURE_SCENES[i]!;
        const mockLeft = i % 2 === 0;
        return (
          <FeatureRow key={b.title.text} id={`split-${i}`} title={b.title.text} body={b.body.text} mockLeft={mockLeft} tone={mockLeft ? 'bg' : 'subtle'} srMockup={splits.srMockups[i]?.text ?? ''} mock={<Scene />}>
            {i === 3 && (
              <a href={LINKS.presentation} className="inline-flex min-h-[var(--hit-min)] max-w-full items-center gap-1 self-start text-cta text-action hover:underline">
                <span className="truncate">{splits.vaultLink.text}</span><ChevronRight aria-hidden className="size-4" />
              </a>
            )}
          </FeatureRow>
        );
      })}
    </div>
  );
}
