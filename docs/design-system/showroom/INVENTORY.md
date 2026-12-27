# Inventário de componentes

> GERADO por `apps/showroom/scripts/catalog.mjs` a partir do código. Não edite: rode `pnpm showroom:catalog`.

78 componentes · 238 stories · 6 ainda sem uso em rota: `Marquee` `MasterDetail` `Measure` `MobileNavItem` `MobileShell` `ToastProvider`

## Mapa de dependências (grupos)

```mermaid
flowchart LR
  T[tokens · @organon/design-system] --> U[@organon/ui]
  U --> G0["Ações (3)"]
  U --> G1["Conteúdo (12)"]
  U --> G2["Dados (5)"]
  U --> G3["Feedback (13)"]
  U --> G4["Formulários (6)"]
  U --> G5["Gráficos (9)"]
  U --> G6["Layout (11)"]
  U --> G7["Marca e ícones (4)"]
  U --> G8["Navegação (4)"]
  U --> G9["Overlay (4)"]
  U --> G10["Workspace de agentes (7)"]
  G0 --> G10
  G0 --> G2
  G0 --> G3
  G0 --> G4
  G0 --> G9
  G1 --> G10
  G1 --> G6
  G3 --> G10
  G3 --> G2
  G3 --> G5
  G5 --> G10
  G7 --> G1
```

## Ações

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `Button` | `Spinner` | `BulkActionBar` `ConfirmDialog` `ErrorState` `FileDrop` `FilterBar` `Region` `WorkspaceFooter` | shell global + 25 | 19 | 04 Components/Ações/Button |
| `ScrollHint` | — | — | 2 | 9 | 04 Components/Ações/ScrollHint |
| `Spinner` | — | `Button` `SaveStatus` `StatusPill` | — | 1 | 04 Components/Ações/Button |

## Conteúdo

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `Accordion` | — | — | 3 | 11 | 04 Components/Conteúdo/Accordion |
| `Avatar` | — | `AvatarStack` | 4 | 14 | 04 Components/Conteúdo/Avatar |
| `AvatarStack` | `Avatar` | — | 1 | 1 | 04 Components/Conteúdo/Avatar |
| `Card` | — | — | 27 | 10 | 04 Components/Conteúdo/Card |
| `Chip` | — | `TechniqueHeader` | shell global + 13 | 9 | 04 Components/Conteúdo/Chip |
| `GradientBorderCard` | — | — | 1 | 3 | 04 Components/Conteúdo/GradientBorderCard |
| `Heading` | — | `SectionHeader` | 22 | 7 | 04 Components/Conteúdo/Heading |
| `InlineGlyph` | — | — | 2 | 6 | 04 Components/Conteúdo/InlineGlyph |
| `ListRow` | `IconTile` | — | 3 | 8 | 04 Components/Conteúdo/ListRow |
| `Marquee` | — | — | — | 0 | 04 Components/Conteúdo/Marquee |
| `Reveal` | — | — | 2 | 0 | 04 Components/Conteúdo/Reveal |
| `Text` | — | `SectionHeader` | 7 | 9 | 04 Components/Conteúdo/Text |

## Dados

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `BulkActionBar` | `Button` | — | 3 | 11 | 04 Components/Dados/BulkActionBar |
| `Diagram` | — | — | 1 | 15 | 04 Components/Dados/Diagram |
| `FilterBar` | `Button` | — | 3 | 9 | 04 Components/Dados/FilterBar |
| `ReorderList` | — | — | 3 | 12 | 04 Components/Dados/ReorderList |
| `Table` | `Skeleton` | — | 15 | 22 | 04 Components/Dados/Table |

## Feedback

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `Banner` | — | — | 2 | 12 | 04 Components/Feedback/Banner |
| `EmptyState` | — | — | 17 | 10 | 04 Components/Feedback/EmptyState |
| `ErrorState` | `Button` | — | 23 | 12 | 04 Components/Feedback/ErrorState |
| `EvidenceTag` | — | `ListViz` `Region` | 6 | 10 | 04 Components/Feedback/EvidenceTag |
| `GettingStarted` | — | — | 2 | 20 | 04 Components/Feedback/GettingStarted |
| `HelpTip` | — | — | 3 | 11 | 04 Components/Feedback/HelpTip |
| `LockedAction` | — | — | 3 | 10 | 04 Components/Feedback/LockedAction |
| `OfflineBanner` | — | — | shell global | 7 | 04 Components/Feedback/OfflineBanner |
| `SaveStatus` | `Spinner` | — | 5 | 5 | 04 Components/Feedback/SaveStatus |
| `Skeleton` | — | `Region` `Table` | shell global + 22 | 5 | 04 Components/Feedback/Skeleton |
| `StatusPill` | `Spinner` | `Region` | 14 | 10 | 04 Components/Feedback/StatusPill |
| `Toast` | — | `ToastProvider` | — | 11 | 04 Components/Feedback/Toast |
| `ToastProvider` | `Toast` | — | — | 2 | 04 Components/Feedback/Toast |

## Formulários

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `Field` | — | — | 13 | 5 | 04 Components/Formulários/Field |
| `FileDrop` | `Button` | — | 2 | 19 | 04 Components/Formulários/FileDrop |
| `Input` | — | — | shell global + 14 | 15 | 04 Components/Formulários/Input |
| `Select` | — | — | 10 | 12 | 04 Components/Formulários/Select |
| `Switch` | — | — | 1 | 14 | 04 Components/Formulários/Switch |
| `Textarea` | — | — | 8 | 10 | 04 Components/Formulários/Textarea |

## Gráficos

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `BarsViz` | — | `RegionViz` | 2 | 10 | 04 Components/Gráficos/BarsViz |
| `BrushProvider` | — | — | 3 | 0 | 04 Components/Gráficos/RegionViz |
| `Iceberg` | — | `RegionViz` | 2 | 17 | 04 Components/Gráficos/Iceberg |
| `LinesViz` | — | `RegionViz` | 2 | 5 | 04 Components/Gráficos/LinesViz |
| `ListViz` | `EvidenceTag` | `RegionViz` | — | 7 | 04 Components/Gráficos/ListViz |
| `MatrixViz` | — | `RegionViz` | — | 6 | 04 Components/Gráficos/MatrixViz |
| `NetworkViz` | — | `RegionViz` | 2 | 10 | 04 Components/Gráficos/NetworkViz |
| `RegionViz` | `BarsViz` `Iceberg` `LinesViz` `ListViz` `MatrixViz` `NetworkViz` | `Region` | — | 2 | 04 Components/Gráficos/RegionViz |
| `VizTable` | — | `Region` | — | 5 | 04 Components/Gráficos/RegionViz |

## Layout

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `AppShell` | — | — | shell global | 36 | 04 Components/Layout/AppShell |
| `Col` | — | — | 3 | 0 | 04 Components/Layout/Grid |
| `Container` | — | — | 6 | 6 | 04 Components/Layout/Container |
| `Grid` | — | — | 3 | 2 | 04 Components/Layout/Grid |
| `MasterDetail` | — | — | — | 2 | 04 Components/Layout/Grid |
| `Measure` | — | — | — | 1 | 04 Components/Layout/Grid |
| `MobileNavItem` | — | — | — | 9 | 04 Components/Layout/MobileShell |
| `MobileShell` | — | — | — | 22 | 04 Components/Layout/MobileShell |
| `PageHeader` | — | — | 22 | 9 | 04 Components/Layout/PageHeader |
| `Section` | — | — | 1 | 3 | 04 Components/Layout/Section |
| `SectionHeader` | `Heading` `Text` | — | 2 | 2 | 04 Components/Layout/Section |

## Marca e ícones

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `IconTile` | — | `ListRow` | 1 | 1 | 04 Components/Marca e ícones/IconTile |
| `Illustration` | — | `SemanticIcon` | 1 | 5 | 04 Components/Marca e ícones/Illustration |
| `Logo` | — | — | shell global + 5 | 5 | 04 Components/Marca e ícones/Logo |
| `SemanticIcon` | `Illustration` | — | shell global + 3 | 0 | 04 Components/Marca e ícones/SemanticIcon |

## Navegação

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `CommandPalette` | — | — | shell global | 24 | 04 Components/Navegação/CommandPalette |
| `SegmentedControl` | — | `Tabs` | 4 | 12 | 04 Components/Navegação/SegmentedControl |
| `TabPanel` | — | `Tabs` | 1 | 1 | 04 Components/Navegação/Tabs |
| `Tabs` | `SegmentedControl` `TabPanel` | — | 3 | 0 | 04 Components/Navegação/Tabs |

## Overlay

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `BottomSheet` | — | — | shell global + 1 | 16 | 04 Components/Overlay/BottomSheet |
| `ConfirmDialog` | `Button` `Dialog` | — | 5 | 12 | 04 Components/Overlay/ConfirmDialog |
| `Dialog` | — | `ConfirmDialog` | shell global + 4 | 11 | 04 Components/Overlay/Dialog |
| `Tooltip` | — | — | 1 | 6 | 04 Components/Overlay/Tooltip |

## Workspace de agentes

| Componente | Depende de | Usado por | Rotas | Tokens | Story |
|---|---|---|---|---|---|
| `PipelineStepper` | — | — | 2 | 13 | 04 Components/Workspace de agentes/WorkspaceHeader |
| `Region` | `Button` `EvidenceTag` `RegionViz` `Skeleton` `StatusPill` `VizTable` | `RegionGrid` | — | 16 | 04 Components/Workspace de agentes/RegionGrid |
| `RegionChips` | — | — | 3 | 8 | 04 Components/Workspace de agentes/RegionGrid |
| `RegionGrid` | `Region` | — | 3 | 4 | 04 Components/Workspace de agentes/RegionGrid |
| `TechniqueHeader` | `Chip` | — | 2 | 6 | 04 Components/Workspace de agentes/TechniqueHeader |
| `WorkspaceFooter` | `Button` | — | 2 | 9 | 04 Components/Workspace de agentes/WorkspaceFooter |
| `WorkspaceHeader` | — | — | 2 | 16 | 04 Components/Workspace de agentes/WorkspaceHeader |
