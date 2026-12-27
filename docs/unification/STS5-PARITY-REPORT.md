# STS5 · Fase 0 — Inventário e paridade

| Campo | Valor |
|---|---|
| Handoff | ORGANON-STS5-UNIFIED-APP-001 |
| Tarefas | D0.01 a D0.10 |
| Data | 2026-12-27 |
| Base | `claude/affectionate-darwin-uhlhmc` em `c213150` |
| Código alterado | Nenhum (`apps/**`, `packages/**` e `legacy/**` intactos) |
| Estado | Aprovado pelo dono em 2026-12-27, com `/sts5`, XState, D1 e SSE. Execução: [Fase 1](./STS5-PHASE-1-REPORT.md) |

**Fato** = lido no código, no Git ou na Cloudflare. **Hipótese** = falta confirmar. **Recomendação** = proposta.

## 1. Visão geral

```mermaid
flowchart LR
  subgraph F["Fontes localizadas"]
    A["polis-landing<br/>STS5 V1"]
    B["ABAP-MANEGEMENT<br/>ABAP e CLEMA"]
    C["ai-brand-visibility-template<br/>App V1, Desk-OS, Second Brain, Diagnóstico"]
  end
  subgraph O["ORGANON hoje"]
    P["/polis/dashboard"]
    G["/projects e /abap"]
    Z["/apresentacao"]
    H["/hub"]
  end
  subgraph N["Não existe ainda"]
    R["Runs, eventos e checkpoints"]
    S["Streaming com replay"]
    T["RAG do cliente e dos agentes"]
    U["Execução real de agentes"]
    V["Cliente (tenant)"]
  end
  A -->|igual| P
  B -->|igual| G
  B -->|igual| Z
  C -->|falta portar| H
  O -.precisa de.-> N
```

**Conclusão (fato):** STS5 V1, ABAP e CLEMA já estão no repositório. Só o App V1 falta portar. O maior trabalho não são as telas: é a infraestrutura de execução, que não existe.

## 2. Registro de fontes Git (D0.08)

A origem de cada Worker veio do registro de builds da Cloudflare, não do endereço.

| Pendência | Worker | Repositório | Commit no ar | Está no monorepo? | Paridade |
|---|---|---|---|---|---|
| P01 STS5 V1 | `polis-landing` | `l29963691-byte/polis-landing`, `main` | `873929f` | `legacy/admin-polis` | **Código do app igual.** Mudam só `package.json`, `CLAUDE.md`, `.gitignore`, `eslint.config.js`. O `legacy` tem a mais o harness |
| P02 App V1 | `ai-brand-visibility-template` | `LOOPAPPdev/ai-brand-visibility-template`, `main` | `978cb62` | Não | **Falta portar** |
| P03 ABAP | `abap-manegement` | `LOOPAPPdev/ABAP-MANEGEMENT` | `92decaf` | `legacy/abap` | **Igual:** mesma árvore Git (`0ef9f49`) |
| P04 Desk-OS | mesmo do App V1 | mesmo do App V1 | `978cb62` | Não | **Falta portar** |
| P06 Second Brain | mesmo do App V1 | mesmo do App V1 | `978cb62` | Não | **Falta portar** |
| P07 CLEMA | `clema` | `LOOPAPPdev/ABAP-MANEGEMENT`, `clients/prj-01-cleansea` | `92decaf` | `packages/cleansea-presentation` | **Igual:** `SOURCE.json` aponta o mesmo commit; teste de checksum passa |

Limite: as telas publicadas não foram abertas, porque a rede desta sessão bloqueia esses endereços. A comparação foi do código.

## 3. ROUTE_INVENTORY (D0.01, D0.02)

O catálogo gerado registra **32 rotas**: ver [`ROUTE-MATRIX.md`](../design-system/showroom/ROUTE-MATRIX.md). Nenhuma rota `/sts5` existe.

| Área | Prefixo | Estado |
|---|---|---|
| Hub | `/hub` | Existe. Lista links por grupo; ainda não filtra por permissão |
| STS5 / POLIS | `/polis`, `/polis/dashboard`, alias `/polis/app` | Existe |
| Projetos | `/projects/:projectId/*` | Existe: atividades, evidências, planilha, documentos, modelos, studio |
| ABAP | `/abap/*` | Existe |
| Apresentação CLEMA | `/apresentacao/*` | Existe, público, dados simulados |
| STS5, Desk-OS, Second Brain, Infographics, Diagnóstico, Classroom, Maestro | — | **Não existe** |

### Telas de origem para destino

| Tela do App V1 | O que faz (fato) | Destino proposto |
|---|---|---|
| A · `a4-bento-modular` | Layouts e editor de A4 em módulos | `/projects/:projectId/desk-os/overview` |
| B · `a4-bento-27-cards` | 27 cards em 3 faces; inspeção, exportação, impressão A4 | `/projects/:projectId/desk-os/cards` |
| C | O endereço enviado é igual ao de B | **P05: falta o endereço** |
| D · `a4-bento-kit` | 27 cards com 4 campos; editor e impressão A4 | `/projects/:projectId/desk-os/kit` |
| `diretorio-bento` | 30 prompts + documentos Markdown, Mermaid, CSV | `/projects/:projectId/second-brain` |
| `cleansea-operacao` | Questionário de 9 etapas e 18 campos; processo com 19 nós, 18 ligações, 7 riscos | `/projects/:projectId/diagnostic` |

Atenção: o Second Brain de origem guarda tudo **no navegador** (`localStorage`). Não há servidor, busca semântica nem isolamento. É uma tela a portar, não um RAG.

## 4. UIX_INVENTORY (D0.03, D0.04)

| Item | Fato |
|---|---|
| Componentes | 78, com 225 stories. Lista: [`INVENTORY.md`](../design-system/showroom/INVENTORY.md) |
| Peças prontas para o STS5 | `AppShell`, `WorkspaceHeader`, `PipelineStepper`, `RegionGrid`, `TechniqueHeader`, `WorkspaceFooter`, `EvidenceTag`, `Table`, `FilterBar`, `CommandPalette` |
| Sem uso em rota | `Marquee`, `MasterDetail`, `Measure`, `MobileNavItem`, `MobileShell`, `ToastProvider` |
| Tokens | 12 arquivos em `packages/design-system/tokens` e 3 temas |
| Lacuna provável | Folha A4 para impressão. **Hipótese:** exige padrão novo; confirmar no mapa de composição |

O App V1 tem CSS próprio e ícones Phosphor. Portar = refazer com `@organon/ui`, não copiar.

## 5. Runtime (D0.05, D0.07)

| Medida | Valor |
|---|---|
| Fases · atividades · tarefas · entregáveis | 6 · 36 · 48 · 12 |
| Agentes declarados | 12 |
| Motor | XState 5, com regras em `engine.ts` e YAML validado por Zod |

**Achado principal (fato):** o workspace é uma **demonstração por tempo**. A máquina espera `duracao_ms` e avança. "48 tarefas" é a soma de um número do YAML. Nenhum agente é chamado, e nada da execução é gravado.

**Consequência:** o motor serve para reuso nas regras (dependência, liberação de fase, repetição). Faltam executor, gravação e retomada.

### 12 entregáveis e E1–E16

| | 12 atuais | E1–E16 |
|---|---|---|
| Natureza | Saídas das fases da pauta legislativa | Tipos de artefato do projeto do cliente |
| Onde vivem | `polis.workflow.yaml` | Não existe |

**Recomendação:** são coisas diferentes. Manter os 12 como estão e criar um catálogo versionado e configurável para os 16.

## 6. Serviços ABAP (D0.06)

35 rotas REST em `/api/v1`, 27 ferramentas MCP, autenticação, permissões, Drive, Sheets e studio já estão em `@organon/abap-core` e `@organon/auth`. O MCP não marca `DONE` nem `VERIFIED`. Itens ainda `parcial` ou `pendente` estão em [`migration-matrix.csv`](./migration-matrix.csv).

## 7. DATABASE_INVENTORY (D0.10)

D1 com Drizzle: 16 tabelas, 8 migrações.

| Grupo | Tabelas | Isolamento |
|---|---|---|
| Projeto | `projects`, `project_events`, `project_models`, `deleted_projects`, `client_plugins` | `project_id` |
| Governança | `activities`, `activity_events`, `evidence` | `project_id` |
| Studio | `studio_members`, `studio_artifacts`, `studio_files` | `project_id` |
| Integração | `google_credentials`, `sheet_snapshots`, `sync_runs` | `project_id`, exceto a credencial |
| Plataforma | `app_settings`, `api_tokens` | Global |

### Mapa de dados que falta

```mermaid
erDiagram
  CLIENTE ||--o{ PROJETO : possui
  CLIENTE ||--o{ MEMBRO : autoriza
  PROJETO ||--o{ EXECUCAO : roda
  EXECUCAO ||--o{ EVENTO : registra
  EXECUCAO ||--o{ CHECKPOINT : retoma
  PROJETO ||--o{ ENTREGAVEL : gera
  ENTREGAVEL ||--o{ VERSAO : guarda
  PROJETO ||--o{ DOCUMENTO : alimenta
  EXECUCAO ||--o{ APROVACAO : pede
```

Só `PROJETO` existe hoje, além dos artefatos do studio. Não há cliente nem membro da equipe: a sessão da equipe vê **todos** os projetos, e só o convidado é limitado.

## 8. DEPENDENCY_INVENTORY e matriz DEVINSTALL (D0.09)

Versões resolvidas: `react-router` 7.18.8, `hono` 4.13.27, `xstate` 5.33.5, `zod` 4.6.7 (e uma cópia 4.6.6 transitiva).

| Capacidade | Situação | Decisão recomendada |
|---|---|---|
| Monorepo, UIX, tokens, XState, Zod, Drizzle, MCP | Existe | Reusar |
| Executor de agentes | Não existe | ADR na Fase 2 |
| Runs, eventos, checkpoints | Não existe | Criar em D1, com a estrutura atual |
| Streaming | Não existe | SSE com número de sequência; retomada pelos eventos gravados |
| Durable Objects | Não existe | Só se o teste de concorrência pedir |
| LangGraph, LangChain, LangSmith | Não existe | **Não instalar.** Reavaliar só se o XState não atender |
| RAG e índice vetorial | Não existe | ADR próprio; dois índices separados |
| Flowable | Não existe aqui | Adapter; ver P08 |
| PostgreSQL / Neon | Não existe aqui | **Não migrar agora.** ADR próprio |

## 9. INTEGRATION_GAP_REPORT

| ID | Pendência | Resultado | Situação |
|---|---|---|---|
| P01, P02, P04, P06 | Repositórios de origem | Localizados e lidos | **Resolvida** |
| P03, P07 | Paridade ABAP e CLEMA | Código igual | **Resolvida** |
| P05 | Tela C do Desk-OS | Endereço repetido | **Depende do dono** |
| P08 | Contrato Flowable | Mesmo motor 8.0.0 do ORGANON PME, por REST ([ADR-0014](../decisions/ADR-0014-flowable.md)) | Resolvida em 2026-12-27; falta gravar os segredos no Worker |
| P09 | LangGraph | Recomendação: manter XState | ADR na Fase 1 |
| P10 | Neon / PostgreSQL | Recomendação: manter D1 | ADR na Fase 1 |
| P11 | Studio e Classroom | Studio existe em parte (`/projects/:projectId/studio`); Classroom é novo | Fase 3 |
| P12 | Streaming | Recomendação: SSE sobre eventos gravados | ADR na Fase 1 |

### Achados novos

| ID | Achado | Efeito |
|---|---|---|
| N01 | O handoff usa `/sts5`; o documento de arquitetura usa `/app/*` | Recomendação: `/sts5`, que já combina com os prefixos atuais |
| N02 | O fluxo STS5 é simulado, não executa agentes | A Fase 2 é maior que a Fase 1 |
| N03 | Não existe cliente nem membro da equipe no banco | Precisa vir antes de dado real de cliente |
| N04 | O Maestro está no branch `claude/epic-pasteur-rqhiv7`: 1.295 arquivos, com plugins de terceiros | Não integrar em bloco. Triar por licença e uso |
| N05 | O branch `claude/nifty-meitner-y6u9x7` (marca e ilustrações) tem 1 conflito conhecido | Integrar antes das telas novas, se o dono aprovar |
| N06 | A senha fraca temporária ainda é permitida ([`routes.md`](../contracts/routes.md)) | Encerrar antes de dado real |
| N07 | A 5ª área está marcada como "a confirmar" nos documentos | Não criar até o dono nomear |
| N08 | O LOOP é um workspace previsto, mas o handoff não aponta a fonte dele e não há motor de simulação neste repositório | Definir a fonte antes da Fase 3 |

## 10. Linha de base

| Verificação | Resultado |
|---|---|
| `pnpm guard` | Passou: 0 importações proibidas |
| `pnpm ds:gate` | Passou: 412 arquivos, 0 exceções |
| `pnpm showroom:check` | Passou: 78 componentes, 32 rotas |
| `pnpm test:infra` | Passou |
| `pnpm test` | 605 passaram, 1 pulado |
| `pnpm check-types` | Passou |
| `pnpm build` | Passou |

Não executado: e2e, regressão visual e axe (`tests/e2e`). O ambiente usou Node 22; o CI usa Node 24.

## 11. Plano da Fase 1 (aprovado em 2026-12-27)

| TASK_ID | OWNER | TARGET_PATH | Critério de aceite |
|---|---|---|---|
| F1.1 | orquestrador | `docs/decisions/` | ADRs de runtime (P09), dados (P10) e streaming (P12) registrados |
| F1.2 | shell | `apps/web/app/routes/hub/` | QUANDO a pessoa abre `/hub`, ENTÃO vê só as áreas permitidas ao papel dela |
| F1.3 | shell | `apps/web/app/routes/sts5/` | QUANDO abre `/sts5`, ENTÃO vê a área STS5. `/polis/dashboard` continua igual |
| F1.4 | shell | `apps/web/app/layouts/` | O projeto escolhido aparece no topo e vem sempre da rota |
| F1.5 | qa | `tests/` | Rotas antigas respondem como antes; papel sem acesso recebe 403 |

SE uma rota antiga mudar de comportamento, ENTÃO a fase não fecha.

## 12. Decisões do dono

1. Endereço da tela C do Desk-OS.
2. ~~Concordar com `/sts5`, XState, D1 e SSE como base (N01, P09, P10, P12).~~ Aprovado em 2026-12-27: ADR-0008, 0009 e 0010.
3. Integrar ou não o branch de marca antes das telas novas (N05).
4. Fonte do LOOP (N08) e nome da 5ª área (N07), até a Fase 3.
