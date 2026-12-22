# Contrato — componentes (`@organon/ui`)

Dono: `organon-ui-builder`. Importação única: `import { … } from '@organon/ui'`. **Nomes e props existentes são congelados**; acrescentar é livre, mudar exige pedido ao coordenador.

## Já disponível (semente = primitivas do SOT)
`Accordion` · `Avatar` · `AvatarStack` · `Button` (`variant`, `loading`, link via `href`) · `Spinner` · `Card` · `Chip` · `Container` · `Dialog` · `EvidenceTag` (`kind: extraido|inferido|simulado|validado`) · `GradientBorderCard` · `Heading` · `IconTile` · `InlineGlyph` · `Input` (`label`, `error`) · `ListRow` · `Marquee` · `Reveal` · `ScrollHint` · `Section` · `SectionHeader` · `SegmentedControl` · `Skeleton` · `StatusPill` (`state: pendente|pronta|executando|concluida|bloqueada|erro`) · `Text` (`limit`) · `cn` · `useMedia` · `useReducedMotion` · `LIMITS`

## Entregue pelo ui-builder (T2.2/T2.3 — antes "reservados"; nomes mantidos)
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

## Detalhes da entrega (acréscimos, sem renomear)
- Subpaths no `package.json`: `.` · `./primitives` · `./charts` · `./workspace`. `.` reexporta primitivas, componentes e layouts.
- Extras em `@organon/ui`: `ToastProvider` (obrigatório para `useToast`), `TabPanel`, `MobileNavItem`, `useSize`, `useFocusTrap`, tipos `TableSort`, `SelectOption`, `FieldControlProps`, `SheetSnap`.
- `@organon/ui/charts`: também `VizTable`, `vizRows`, `revealCount`, tipos (`VizSpec`, `NetworkSpec`, `Node`, `Edge`…), geometria (`validateNetwork`, `route`, `place`, `icebergGeometry`) e brushing (`BrushProvider`, `createBrushStore`, `useBrush`, `useBrushHandlers`). Viz recebem `spec` + `fraction?` + `label`; **`RegionViz` recebe `spec`** (no SOT era `atividadeId`). Dados de demo não vivem no ui.
- `@organon/ui/workspace`: também `RegionChips`, `gridTemplate`, `REGION_IDS`, tipos `RegionId`, `ActivityStatus`, `PhaseStatus`, `RegionGridItem`, `PipelinePhase`. Tudo por props/callbacks (sem XState).
- Docs: `packages/ui/docs/<Componente>.md`.
- O app precisa incluir as classes do ui no Tailwind: `@source "../../packages/ui/src";` (ajuste o caminho relativo ao CSS do app).

- `AppShell bleed` (boolean, padrão `false`): tira o padding do `<main>` para telas cheias (ex.: `/polis/dashboard`). `AppShell` e `MobileShell` usam só `--space-*`, `--gutter` e `--mobile-*`.

## Pendências de token
- **Toast auto-dismiss (3,2 s, comportamento CLEMA):** não existe token de duração para isso (`--dur-*` só tem fast/base/slow = 150/300/500 ms). Hoje é a constante `AUTO_DISMISS_S = 3.2` em `packages/ui/src/components/Toast.tsx`, sobrescrevível por `show(msg, { duration })`. Pedido ao ds-architect: criar um token (ex.: `dur.toast`) e o ui passa a lê-lo. Nenhum valor foi inventado.
- Largura do rail do `AppShell` (`lg`): derivada `calc(var(--space-16)*4)`; sem token próprio.

## Regras
- Estilo só por utilitárias do `@theme` ou `var(--…)` do contrato de tokens. Sem hex/px/ms.
- Estado nunca só por cor (forma + ícone + texto). Toque ≥ 44.
