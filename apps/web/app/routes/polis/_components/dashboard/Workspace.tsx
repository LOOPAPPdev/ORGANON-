import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { BrushProvider, createBrushStore } from '@organon/ui/charts';
import { DeliverablesList } from './deliverables/DeliverablesList';
import { DocumentPanel } from './document/DocumentPanel';
import { useMedia } from '@organon/ui';
import { breakpoints } from '@organon/design-system/tokens';
import { OperationLog } from './presenter/OperationLog';
import { formatPautaId } from '../lib/format';
import { useWorkspace } from './context';
import { useShortcuts } from './useShortcuts';
import { ConnectedFooter, ConnectedHeader, ConnectedRegionChips, ConnectedRegionGrid, ConnectedTechniqueHeader } from './connected';

/** Anúncio aria-live da última operação relevante. */
function LiveRegion() {
  const { c } = useWorkspace();
  const last = [...c.log].reverse().find((l) => l.evento !== 'STEP');
  return <p aria-live="polite" className="sr-only">{last?.texto ?? ''}</p>;
}

/**
 * Workspace único (CLAUDE.md §2.1). ≥1280: canvas ≈70% | documento + entregáveis ≈30%, altura da janela.
 * 1024–1279: 65/35. <1024: coluna única. <768: uma região por vez (chips).
 */
export function Workspace() {
  const { m } = useWorkspace();
  const mobile = useMedia(`(max-width: ${breakpoints.md - 1}px)`);
  useShortcuts();
  // Um store de brushing por Workspace, compartilhado por canvas (viz) e DocumentPanel (SourceSpan).
  const [brush] = useState(() => createBrushStore());
  return (
    <BrushProvider store={brush}>
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col bg-bg text-text xl:h-dvh">
        <a href="#canvas" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[var(--z-modal)] focus:rounded-pill focus:bg-surface focus:px-4 focus:py-2">Pular para o canvas</a>
        <h1 className="sr-only">{`Workspace ${m.wf.meta.nome} · ${formatPautaId(m.wf.pauta.id)}`}</h1>
        <ConnectedHeader />
        <main className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[minmax(0,70fr)_minmax(0,30fr)]">
          <div id="canvas" className="flex min-h-0 flex-col gap-4 px-[var(--gutter)] py-5 xl:px-6">
            <ConnectedTechniqueHeader />
            {mobile && <ConnectedRegionChips />}
            <div className="flex min-h-[28rem] flex-1 flex-col md:min-h-[38rem] xl:min-h-0">
              <ConnectedRegionGrid layout={mobile ? 'focus' : 'grid3x2'} />
            </div>
          </div>
          <aside aria-label="Documento, entregáveis e operações" className="grid min-h-0 content-start gap-8 border-line px-[var(--gutter)] pb-8 md:grid-cols-2 xl:flex xl:flex-col xl:overflow-y-auto xl:border-l xl:px-6 xl:py-5">
            <DocumentPanel />
            <div className="flex flex-col gap-8">
              <DeliverablesList />
              <OperationLog />
            </div>
          </aside>
        </main>
        <ConnectedFooter />
        <LiveRegion />
      </div>
    </MotionConfig>
    </BrushProvider>
  );
}
