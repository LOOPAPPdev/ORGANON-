# Workspace

**Fonte:** `src/workspace/`

`@organon/ui/workspace`: `RegionGrid` (+ `RegionChips`, `gridTemplate`), `Region`, `PipelineStepper`, `TechniqueHeader`, `WorkspaceHeader`, `WorkspaceFooter`. Desacoplados do XState: o polis-integrator liga a máquina.

## Variantes
`RegionGrid layout`: `grid3x2` · `focus` (<768)

## Props
Dados por props (`regions`, `phases`, `progress`, `primary`…) e callbacks (`onSelect`, `onRetry`, `onRunPhase`…). Tipos locais: `RegionId`, `ActivityStatus`, `PhaseStatus`.

## Estados
Região: skeleton · running · done · selected · preview · error. Fase: bloqueada · liberada · executando · concluída.

## Acessibilidade
Grade = `role=group` com roving tabindex (setas 2D); região = botão com `aria-pressed`/`aria-expanded`; stepper com `aria-current=step` e motivo do bloqueio; progresso `role=progressbar`.

## Do
Uma primária só (`WorkspaceFooter.primary`). Contadores derivados chegam prontos.

## Don't
Não transforme a grade em 6 cards. Não anime sem evento do workflow.
