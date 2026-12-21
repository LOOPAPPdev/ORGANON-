# Contrato — componentes (`@organon/ui`)

Dono: `organon-ui-builder`. Importação única: `import { … } from '@organon/ui'`. **Nomes e props existentes são congelados**; acrescentar é livre, mudar exige pedido ao coordenador.

## Já disponível (semente = primitivas do SOT)
`Accordion` · `Avatar` · `AvatarStack` · `Button` (`variant`, `loading`, link via `href`) · `Spinner` · `Card` · `Chip` · `Container` · `Dialog` · `EvidenceTag` (`kind: extraido|inferido|simulado|validado`) · `GradientBorderCard` · `Heading` · `IconTile` · `InlineGlyph` · `Input` (`label`, `error`) · `ListRow` · `Marquee` · `Reveal` · `ScrollHint` · `Section` · `SectionHeader` · `SegmentedControl` · `Skeleton` · `StatusPill` (`state: pendente|pronta|executando|concluida|bloqueada|erro`) · `Text` (`limit`) · `cn` · `useMedia` · `useReducedMotion` · `LIMITS`

## A entregar pelo ui-builder (nomes reservados — consumidores podem importar já)
| Export | Uso | Origem do comportamento |
|---|---|---|
| `Table`, `TableColumn<T>` | listas de atividades, histórico, tokens | ABAP (comportamento) + SOT (estilo) |
| `Toast`, `useToast()` | confirmações `aria-live` | CLEMA |
| `BottomSheet` (`snap: peek|half|full`) | ações rápidas, confirmação móvel | CLEMA + SOT §4.8 |
| `Tooltip` | ajuda contextual | ABAP (comportamento) |
| `Field` (`label`, `hint`, `error`, `children`) + `Select`, `Textarea`, `Switch` | formulários | SOT `Input` |
| `Tabs` | navegação por abas (alias semântico de `SegmentedControl` com `role=tablist`) | SOT |
| `AppShell` (`header`, `nav`, `aside`, `footer`) | layout global web | SOT Workspace |
| `MobileShell` (`title`, `onBack`, `bottomBar`, `drawer`) | shell 390×844 | CLEMA |
| `PageHeader` (`title`, `subtitle`, `actions`) | topo de cada tela | SOT `SectionHeader` |
| `EmptyState`, `ErrorState` | vazio / erro | SOT §10 |
| `@organon/ui/charts`: `BarsViz`, `LinesViz`, `NetworkViz`, `MatrixViz`, `ListViz`, `RegionViz`, `Iceberg` | dataviz | SOT `src/viz` |
| `@organon/ui/workspace`: `RegionGrid`, `Region`, `PipelineStepper`, `TechniqueHeader`, `WorkspaceHeader`, `WorkspaceFooter` | dashboard POLIS | SOT `src/workspace` |

## Regras
- Estilo só por utilitárias do `@theme` ou `var(--…)` do contrato de tokens. Sem hex/px/ms.
- Estado nunca só por cor (forma + ícone + texto). Toque ≥ 44.
