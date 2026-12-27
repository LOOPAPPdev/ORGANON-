# Matriz Route → Page Template → Pattern → Component → Story

> GERADO por `apps/showroom/scripts/catalog.mjs` a partir do código. Não edite: rode `pnpm showroom:catalog`.

Componentes do shell global (todas as rotas com `app-layout`): `AppShell` `BottomSheet` `Button` `Chip` `CommandPalette` `Dialog` `Input` `Logo` `OfflineBanner` `SemanticIcon` `Skeleton`

| Rota | Template | Padrões | Componentes de `@organon/ui` | Story |
|---|---|---|---|---|
| `/` | — | — | _Só redireciona (/hub ou /polis)._ | — |
| `/abap` | Home (Hub) | Navegação | `Card` `Chip` `EmptyState` `ErrorState` `PageHeader` `Skeleton` | `07-page-storyboard-home--abapinicio` |
| `/abap/*` | Erro e não encontrado | Erros | `Button` `EmptyState` | `07-page-storyboard-erros--abapinexistente` |
| `/abap/agent` | Detalhamento | Agentes e evidências, Feedback | `Button` `Card` `Chip` `EmptyState` `ErrorState` `Heading` `PageHeader` `Skeleton` | `07-page-storyboard-detalhamento--agenteabap` |
| `/abap/agent.zip` | — | — | _Download do plugin._ | — |
| `/abap/canvas` | Canvas | Navegação, Agentes e evidências | `Button` `Card` `Chip` `EmptyState` `ErrorState` `Heading` `PageHeader` `SegmentedControl` `Select` `Skeleton` | `07-page-storyboard-canvas--abap` |
| `/abap/dashboard` | Dashboard | Navegação, Feedback | `BarsViz` `Button` `Card` `Chip` `EmptyState` `ErrorState` `Heading` `PageHeader` `Skeleton` `StatusPill` | `07-page-storyboard-dashboard--abap` |
| `/abap/showcase` | Catálogo | Navegação | `Accordion` `Avatar` `BarsViz` `Button` `Card` `Chip` `Dialog` `EmptyState` `ErrorState` `EvidenceTag` `Field` `Heading` `Input` `ListRow` `PageHeader` `Select` `Skeleton` `StatusPill` `Switch` `Table` `Tabs` `Text` `Textarea` `Tooltip` | `07-page-storyboard-catálogo--showcaseabap` |
| `/abap/studio` | Listagem | Navegação, Estado vazio | `Card` `Chip` `EmptyState` `ErrorState` `PageHeader` `Skeleton` | `07-page-storyboard-listagem--studioabap` |
| `/admin` | — | — | _Redireciona para /admin/settings._ | — |
| `/admin/settings` | Configurações | Formulários, Tabelas, Feedback | `Button` `Card` `Container` `EmptyState` `ErrorState` `Field` `Heading` `Input` `PageHeader` `Select` `StatusPill` `Table` `Text` | `07-page-storyboard-configurações--administracao` |
| `/design-system` | Catálogo | Navegação | `Accordion` `Avatar` `AvatarStack` `Banner` `BulkActionBar` `Button` `Card` `Chip` `Col` `ConfirmDialog` `Container` `Diagram` `FileDrop` `FilterBar` `GettingStarted` `Grid` `Heading` `HelpTip` `Iceberg` `IconTile` `Illustration` `InlineGlyph` `Input` `ListRow` `LockedAction` `Logo` `ReorderList` `SaveStatus` `ScrollHint` `SemanticIcon` `Skeleton` `StatusPill` `Table` `Tabs` `Text` | `07-page-storyboard-catálogo--designsystem` |
| `/hub` | Home (Hub) | Navegação, Busca | `Button` `Card` `Chip` `Col` `GettingStarted` `Grid` `PageHeader` `SemanticIcon` `StatusPill` | `07-page-storyboard-home--hub` |
| `/login` | Autenticação | Formulários, Erros | `Button` `Card` `Container` `ErrorState` `Heading` `Input` `StatusPill` `Text` | `07-page-storyboard-autenticação--entrar` |
| `/logout` | Autenticação | Formulários | `Button` `Card` `ConfirmDialog` `Container` `Heading` `SaveStatus` `Text` | `07-page-storyboard-autenticação--sair` |
| `/organon` | Landing Page | Navegação, Formulários, Feedback | `Accordion` `Avatar` `BottomSheet` `BrushProvider` `Button` `Card` `Chip` `Container` `Field` `GradientBorderCard` `Heading` `Input` `Logo` `RegionChips` `RegionGrid` `Reveal` `Section` `SectionHeader` `SegmentedControl` `StatusPill` `Text` `Textarea` | `07-page-storyboard-landing--organon` |
| `/polis` | Landing Page | Navegação, Formulários | `Avatar` `Button` `Container` `Heading` `InlineGlyph` `ListRow` `Logo` `Reveal` `ScrollHint` `SectionHeader` `StatusPill` `Text` | `07-page-storyboard-landing--polis` |
| `/polis/app` | Workspace de agentes | Agentes e evidências, Navegação, Feedback | `BrushProvider` `Chip` `EvidenceTag` `Logo` `PipelineStepper` `RegionChips` `RegionGrid` `TechniqueHeader` `WorkspaceFooter` `WorkspaceHeader` | `07-page-storyboard-workspace-de-agentes--polisdashboard` |
| `/polis/dashboard` | Workspace de agentes | Agentes e evidências, Navegação, Feedback | `BrushProvider` `Chip` `EvidenceTag` `Logo` `PipelineStepper` `RegionChips` `RegionGrid` `TechniqueHeader` `WorkspaceFooter` `WorkspaceHeader` | `07-page-storyboard-workspace-de-agentes--polisdashboard` |
| `/polis/design-system` | — | — | _Redireciona para /design-system._ | — |
| `/projects` | Listagem | Tabelas, Formulários, Modais, Estado vazio | `Button` `Card` `Dialog` `EmptyState` `ErrorState` `Heading` `Input` `PageHeader` `Skeleton` `Table` | `07-page-storyboard-listagem--projetos` |
| `/projects/:projectId` | Detalhamento | Navegação, Erros | `Card` `ErrorState` `Heading` `PageHeader` `Skeleton` | `07-page-storyboard-detalhamento--projeto` |
| `/projects/:projectId/*` | Erro e não encontrado | Erros | `Card` `ErrorState` `Skeleton` | `07-page-storyboard-erros--secaoinexistente` |
| `/projects/:projectId/activities` | Listagem | Filtros, Tabelas, Notificações, Estado vazio | `BulkActionBar` `Button` `Card` `Chip` `Dialog` `EmptyState` `ErrorState` `Field` `FilterBar` `HelpTip` `PageHeader` `ReorderList` `Select` `Skeleton` `StatusPill` `Table` | `07-page-storyboard-listagem--atividades` |
| `/projects/:projectId/activities/:activityId` | Detalhamento | Formulários, Agentes e evidências, Feedback | `BulkActionBar` `Button` `Card` `Chip` `ConfirmDialog` `Dialog` `EmptyState` `ErrorState` `Field` `FilterBar` `Heading` `HelpTip` `Input` `LockedAction` `PageHeader` `ReorderList` `SaveStatus` `Select` `Skeleton` `StatusPill` `Table` | `07-page-storyboard-detalhamento--atividade` |
| `/projects/:projectId/diagnostico` | Listagem | Navegação, Estado vazio | `BarsViz` `Button` `Card` `EmptyState` `ErrorState` `Heading` `PageHeader` `SegmentedControl` `Skeleton` `StatusPill` `Table` `TabPanel` | `07-page-storyboard-listagem--diagnosticos` |
| `/projects/:projectId/diagnostico/:modelId/:parte?` | Detalhamento | Formulários, Tabelas, Feedback | `Banner` `BarsViz` `Button` `Card` `ErrorState` `EvidenceTag` `Field` `Heading` `Input` `PageHeader` `SegmentedControl` `Select` `Skeleton` `StatusPill` `Table` `TabPanel` `Textarea` | `07-page-storyboard-detalhamento--diagnosticoasis` |
| `/projects/:projectId/docs` | Formulário | Formulários, Feedback, Estado vazio | `Button` `Card` `ConfirmDialog` `EmptyState` `ErrorState` `Field` `FileDrop` `Heading` `Input` `LockedAction` `PageHeader` `SaveStatus` `Skeleton` `Table` `Textarea` | `07-page-storyboard-formulários--documentos` |
| `/projects/:projectId/evidence` | Listagem | Tabelas, Agentes e evidências, Estado vazio | `Button` `Card` `EmptyState` `ErrorState` `PageHeader` `Skeleton` `Table` | `07-page-storyboard-listagem--evidencias` |
| `/projects/:projectId/models` | Listagem | Formulários, Estado vazio | `Button` `Card` `EmptyState` `ErrorState` `Field` `Heading` `PageHeader` `Skeleton` `Textarea` | `07-page-storyboard-listagem--modelos` |
| `/projects/:projectId/models/:modelId` | Detalhamento | Navegação, Formulários | `Button` `Card` `ConfirmDialog` `ErrorState` `Field` `Heading` `Input` `PageHeader` `SaveStatus` `SegmentedControl` `Skeleton` `Table` `TabPanel` `Tabs` `Textarea` | `07-page-storyboard-detalhamento--modelo` |
| `/projects/:projectId/runs` | Listagem | Tabelas, Formulários, Estado vazio | `Button` `Card` `EmptyState` `ErrorState` `Field` `Heading` `Input` `PageHeader` `Select` `Skeleton` `StatusPill` `Table` | `07-page-storyboard-listagem--execucoes` |
| `/projects/:projectId/runs/:runId` | Detalhamento | Agentes e evidências, Formulários, Feedback, Erros | `Banner` `BarsViz` `Button` `Card` `ErrorState` `EvidenceTag` `Field` `Heading` `Input` `LinesViz` `NetworkViz` `PageHeader` `SegmentedControl` `Select` `Skeleton` `StatusPill` `Table` `TabPanel` `Textarea` | `07-page-storyboard-detalhamento--execucao` |
| `/projects/:projectId/sheets` | Detalhamento | Tabelas, Feedback, Erros | `Button` `Card` `ErrorState` `Heading` `PageHeader` `SegmentedControl` `Skeleton` `Table` | `07-page-storyboard-detalhamento--planilha` |
| `/projects/:projectId/studio` | Detalhamento | Formulários, Agentes e evidências | `Button` `Card` `EmptyState` `ErrorState` `Field` `Heading` `Input` `PageHeader` `Select` `Skeleton` `Table` | `07-page-storyboard-detalhamento--studio` |
| `/shell-index` | — | Busca | _JSON da busca global._ | — |
| `/sts5` | Home (Hub) | Navegação, Erros | `Button` `Card` `Col` `EmptyState` `ErrorState` `EvidenceTag` `Field` `Grid` `Heading` `Input` `PageHeader` `Select` `SemanticIcon` `Skeleton` `StatusPill` `Table` `Textarea` | `07-page-storyboard-home--sts5` |
| `/sts5/:domain` | Detalhamento | Formulários, Tabelas, Feedback | `Button` `Card` `ErrorState` `EvidenceTag` `Field` `Heading` `Iceberg` `Input` `LinesViz` `NetworkViz` `PageHeader` `Select` `Skeleton` `StatusPill` `Table` `Textarea` | `07-page-storyboard-detalhamento--sts5modelagem` |
