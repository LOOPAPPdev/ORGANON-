---
id: ADR-PRD-FRD-SRS-STS5-ROUTE-INTEGRATION-001
title: "ORGANON — Integração de rotas, workspaces e fontes STS5"
type: "ADR-PRD-FRD-SRS"
status: "proposed"
version: "1.0.0"
date: "2026-12-27"
owner: "ORGANON"
product: "ORGANON"
workstream: "STS5 / Unified App"
priority: "P0"
repository: "LOOPAPPdev/ORGANON-"
base_branch: "claude/affectionate-darwin-uhlhmc"
working_branch: "claude/sts5-route-integration-20261227"
authority:
  - "CLAUDE.md"
  - "docs/BUILD-PLAN.md"
  - "docs/unification/ORGANON-UNIFICATION-001.md"
  - "docs/unification/migration-matrix.csv"
  - "docs/design-system/showroom/INVENTORY.md"
  - "docs/design-system/showroom/ROUTE-MATRIX.md"
constraints:
  - "Preservar funcionalidades existentes."
  - "Não editar legacy/**."
  - "Não duplicar @organon/design-system nem @organon/ui."
  - "Não instalar dependências sem inspeção e aprovação."
  - "Deployment URL não equivale a repositório-fonte."
---

# ADR-PRD-FRD-SRS — Integração de rotas e workspaces STS5

## 0. Instrução executiva

Converter as aplicações e rotas de referência em uma aplicação ORGANON integrada, com shell único, menu de dashboard por áreas e workspaces multiempresa/multicliente. STS5 é o ambiente central de visualização, documentação, execução e simulação de workflows, agentes, skills, comandos, ferramentas e artefatos.

Esta entrega registra a especificação e o plano de execução. A implementação de código exige identificar e inspecionar os repositórios-fonte das aplicações publicadas. Uma URL workers.dev é um deployment executável; não fornece automaticamente histórico Git, manifests, secrets ou autorização para copiar o código.

## 1. Baseline observado no GitHub

- Repositório: LOOPAPPdev/ORGANON-.
- Branch-base: claude/affectionate-darwin-uhlhmc.
- Branch desta especificação: claude/sts5-route-integration-20261227.
- Monorepo pnpm/Turborepo.
- App web: React 19 + React Router 7 + Hono + Cloudflare Workers.
- Pacotes: packages/design-system, packages/ui, packages/abap-core, packages/workflows, auth, permissions, database e types.
- Showroom: inventário registrado com 78 componentes e 225 stories.
- Templates existentes: home, landing, dashboard, workspace, list, detail, form, auth, settings, canvas, docs e error.
- Rotas atuais incluem /hub, /polis, /polis/dashboard, /projects/:projectId/*, /abap/* e /admin/settings.
- A matriz de rotas é gerada por pnpm showroom:catalog. Não editar ROUTE-MATRIX.md manualmente.

## 2. Objetivo de produto

Um app ORGANON, um shell, uma autenticação, um modelo de permissões, runtime integrado e experiências por área. Cada cliente terá contexto, RAG, projetos, execuções, artefatos e permissões isolados, reutilizando infraestrutura compartilhada.

O STS5 deve permitir:
1. selecionar uma área no dashboard;
2. abrir uma ferramenta/workspace;
3. selecionar cliente e projeto;
4. consultar documentos no RAG autorizado;
5. acionar workflow, skill, agente ou comando explicitamente;
6. acompanhar eventos em streaming;
7. inspecionar logs, estado, evidências e aprovações;
8. visualizar/exportar artefatos;
9. retomar execução interrompida sem perder estado persistido.

## 3. 5W2H — programa de integração

| W | Definição |
|---|---|
| What — O quê | Integrar STS5 V1/V2, app V1, diagnóstico AS-IS/TO-BE, Desk-OS A–D, Client Docs/Second Brain, Infographics, Client Studio e Classroom em uma aplicação ORGANON. |
| Why — Por quê | Eliminar dispersão, preservar funcionalidades desenvolvidas e centralizar execução, evidência, documentação e visualização por cliente. |
| Where — Onde | apps/web para rotas/telas; packages/ui e packages/design-system para UIX; packages/workflows e packages/abap-core para domínio/runtime; packages/database para persistência; apps/showroom para catálogo e validação. |
| When — Quando | Inventário → paridade funcional → contratos → shell/rotas → adapters → telas → migração de dados → testes → rollout gradual. |
| Who — Quem | Coordenador ORGANON; agentes de shell, serviços/runtime, migração de telas, UIX e QA, com caminhos de escrita exclusivos conforme BUILD-PLAN. Aprovações externas e operações irreversíveis permanecem humanas. |
| How — Como | Inspecionar fontes/manifests, mapear capacidades, reutilizar templates, portar por fatias verticais, manter aliases, integrar via contratos tipados e validar cada fase. |
| How much — Quanto | Não estimar antes de medir código, dependências, rotas, APIs, dados, assets e testes das fontes. Estimar por fonte após inventário. |

## 4. JTBD — Jobs To Be Done

| ID | Quando... | Quero... | Para que... | Resultado verificável |
|---|---|---|---|---|
| JTBD-01 | Entro no ORGANON | Ver dashboard com áreas | Escolher ambiente rapidamente | Áreas autorizadas aparecem no menu |
| JTBD-02 | Seleciono STS5 | Ver fases, ferramentas, tarefas e estado | Entender onde estou no método | Estado reflete projeto e fase |
| JTBD-03 | Seleciono cliente/projeto | Consultar RAG e documentos | Trabalhar com contexto correto | Isolamento testado |
| JTBD-04 | Envio documento | Indexar e recuperar evidências | Transformar entradas em contexto | Documento, versão, chunks e fonte rastreáveis |
| JTBD-05 | Aciono agente/skill/workflow | Executar rotina | Produzir análise/artefato | Run ID, estado, logs e resultado |
| JTBD-06 | Execução está ativa | Acompanhar eventos em streaming | Entender progresso e intervir | Eventos ao vivo e persistidos |
| JTBD-07 | Agente pede decisão | Aprovar/rejeitar/revisar | Manter controle humano | Decisão auditada |
| JTBD-08 | Processo termina | Abrir infográfico/documento | Comunicar resultado | Artefato versionado e exportável |
| JTBD-09 | Retorno ao projeto | Retomar execução/histórico | Evitar perda de trabalho | Estado recuperado por run/thread |
| JTBD-10 | Administro plataforma | Gerir agentes, skills, tools e integrações | Manter governança | Catálogo, permissões e versões inspecionáveis |

## 5. Inventário das fontes e destinos

### 5.1 STS5 V1 — workspace de referência

- URL: https://polis-landing.adm-loop-app.workers.dev/dashboard
- Papel: referência visual/funcional do dashboard STS5 V1.
- Destino proposto: /sts5 e /sts5/workspace.
- Template: workspace.
- Componentes candidatos: WorkspaceHeader, TechniqueHeader, PipelineStepper, RegionGrid, EvidenceTag e WorkspaceFooter.
- Preservar fases, tarefas, estados, artefatos e comportamento. Mapear antes de substituir.

### 5.2 App V1 — referência complementar

- URL: https://ai-brand-visibility-template.adm-loop-app.workers.dev
- Papel: fonte de telas e experiência do app V1.
- Destino: workspaces ORGANON conforme decomposição funcional.
- Não assumir que toda a aplicação pertence ao STS5; identificar rotas, features e dependências.

### 5.3 ABAP Management — toolbar, visualização e runtime

- URL: https://abap-manegement.adm-loop-app.workers.dev/dashboard
- Papel: referência de toolbar, tokens de visualização, backend e runtime de agentes.
- Destino: shell compartilhado + adapters/serviços ORGANON.
- Pacotes candidatos: packages/abap-core, packages/workflows, packages/auth, packages/permissions e packages/database.
- Reutilizar serviços/contratos; não importar UI/DS legado diretamente. Reescrever UI com @organon/ui.

### 5.4 Diagnóstico do cliente — AS-IS / TO-BE

- URL: https://ai-brand-visibility-template.adm-loop-app.workers.dev/projects/cleansea-operacao
- Destino: /projects/:projectId/diagnostico.
- Template: workspace ou detail, decidido após decomposição.
- Integrações: BPM, Flowable e ORGANON Infographics.
- Saídas: AS-IS, TO-BE, gaps, evidências, processos, roadmap e infográficos.
- Flowable é adapter externo por contrato. Falha do Flowable não pode apagar nem bloquear persistência ORGANON.

### 5.5 Desk-OS — artefato operacional A–D

| ID | URL de origem | Destino proposto | Responsabilidade |
|---|---|---|---|
| A | https://ai-brand-visibility-template.adm-loop-app.workers.dev/projects/a4-bento-modular | /projects/:projectId/desk-os/overview | Visão modular |
| B | https://ai-brand-visibility-template.adm-loop-app.workers.dev/projects/a4-bento-27-cards | /projects/:projectId/desk-os/cards | Catálogo de 27 cards |
| C | https://ai-brand-visibility-template.adm-loop-app.workers.dev/projects/a4-bento-27-cards | Alias de B, sem duplicar implementação | URL fornecida é idêntica à B; confirmar |
| D | https://ai-brand-visibility-template.adm-loop-app.workers.dev/projects/a4-bento-kit | /projects/:projectId/desk-os/kit | Kit físico/operacional |

Desk-OS é artefato imprimível e interface operacional. Deve relacionar agentes, skills, comandos, rotinas, workflows, responsáveis, pré-condições, entradas, saídas, aprovações e evidências. Impressão/exportação não pode ser o único local de persistência.

### 5.6 Client Docs — Second Brains

- URL: https://ai-brand-visibility-template.adm-loop-app.workers.dev/projects/diretorio-bento
- Destino: /projects/:projectId/second-brain.
- Papel: gestão técnica do cliente e base documental contextual.
- Conteúdo: índice, documentos, sessões, fontes, versões, relações, metadados e estado de indexação.
- RAG do cliente é separado do RAG interno dos agentes. Não compartilhar embeddings/chunks entre tenants.

### 5.7 Infographics — design system estrutural

- URL de referência: https://ai-brand-visibility-template.adm-loop-app.workers.dev/projects/diretorio-bento
- Destino: /projects/:projectId/infographics e /projects/:projectId/infographics/:artifactId.
- Papel: catálogo de templates visuais one-page preenchidos com dados/evidências do cliente.
- DS: @organon/design-system e @organon/ui; sem CSS paralelo.
- Agente sugere/preenche; pessoa revisa/publica. Artefato tem versão, fonte e status.

### 5.8 Client Studio e Classroom — CLEMA

- URL: https://clema.adm-loop-app.workers.dev
- Destinos: /clients/:clientId/studio e /clients/:clientId/classroom.
- Reuso: estrutura de navegação e fluxos CLEMA, reimplementados com tokens ORGANON.
- Preservação: manter /apresentacao/* e packages/cleansea-presentation intactos conforme ADR-0003; nova experiência integrada não altera protótipo histórico.
- Não copiar dados de clientes nem secrets do ambiente CLEMA.

## 6. Arquitetura de navegação proposta

### 6.1 Shell único e menu por áreas

- / → redireciona para /hub.
- /hub → dashboard de seleção de áreas.
- /dashboard → alias compatível para /hub, somente após verificar conflitos e auth.
- /sts5 → workspace principal STS5.
- /admin/* → governança/configuração.
- /projects/:projectId/* → contexto de projeto/cliente.
- /clients/:clientId/* → experiências do cliente, resolvidas para projeto/membership autorizado.

Menu:
1. STS5 — System Thinking, Mapping, Modeling, Dynamics, Practice, Quali-Quant.
2. BPM — organograma, processos, AS-IS, TO-BE e roadmap.
3. LOOP — simulação e modelagem dinâmica.
4. Desk-OS — agentes, skills, comandos e rotinas.
5. Maestro — orquestração, execução e supervisão.
6. Infographics — artefatos e templates visuais.
7. Client Studio — gestão e apresentação do cliente.
8. Classroom — formação, sessões, tarefas e materiais.
9. Client Second Brain — documentos, RAG e fontes.
10. Admin — agentes, plugins, skills, ferramentas, schemas, integrações e auditoria.

Cada item é uma área funcional com rota canônica, label, ícone semântico, descrição, permissão e estado. O menu é derivado de registro tipado; não duplicar listas em páginas.

### 6.2 Matriz de rotas

| Rota | Tela | Template | Padrões |
|---|---|---|---|
| /hub | Dashboard de áreas | home | Navegação, busca, cards |
| /sts5 | STS5 overview | workspace | Agentes, evidências, streaming |
| /sts5/system-thinking | System Thinking | workspace | Fases, tarefas, estados |
| /sts5/mapping | Mapping | workspace | Stakeholders, mapas |
| /sts5/modeling | Modeling | canvas | Relações, variáveis, diagramas |
| /sts5/dynamics | Dynamics | canvas | Feedback loops, simulações |
| /sts5/practice | Practice | workspace | Experimentos e intervenções |
| /sts5/quali-quant | Quali-Quant | dashboard | Métricas e evidências |
| /projects/:projectId/diagnostico | Diagnóstico | workspace | Formulários, agentes, evidências |
| /projects/:projectId/desk-os | Desk-OS | docs/workspace | Navegação, impressão, tarefas |
| /projects/:projectId/desk-os/overview | Desk-OS A | detail | Cards e relações |
| /projects/:projectId/desk-os/cards | Desk-OS B/C | list | Filtros, cards, detalhe |
| /projects/:projectId/desk-os/kit | Desk-OS D | docs | Kit e exportação |
| /projects/:projectId/second-brain | Client Docs | docs | Busca, fontes, versões |
| /projects/:projectId/infographics | Catálogo de infográficos | list | Filtros e versões |
| /projects/:projectId/infographics/:artifactId | Infográfico | detail | Evidência, revisão, exportação |
| /clients/:clientId/studio | Client Studio | workspace | Visão do cliente e entregáveis |
| /clients/:clientId/classroom | Classroom | workspace | Turmas, sessões e progresso |
| /admin/agents | Catálogo de agentes | list | Filtros e permissões |
| /admin/skills | Catálogo de skills | list | Versões e dependências |
| /admin/tools | Plugins e tools | list | Contratos e scopes |
| /admin/workflows | Workflows/comandos | list | Versões e estado |
| /admin/integrations | Integrações | settings | Credenciais, health e contratos |

Rotas são propostas. Inclusão definitiva exige conferir apps/web/app/routes.ts, loaders/actions e conflitos. Rotas antigas permanecem aliases durante migração; não remover sem gate de paridade.

## 7. Requisitos funcionais — FRD

| ID | Requisito |
|---|---|
| FR-001 | O sistema DEVE oferecer shell único com menu por áreas, breadcrumbs, identidade ORGANON e navegação responsiva. |
| FR-002 | Dashboard DEVE mostrar áreas conforme permissões e membership. |
| FR-003 | Toda operação de projeto DEVE validar tenantId, clientId, projectId, actorId e correlationId no servidor. |
| FR-004 | RAG do cliente DEVE manter documentos, versões, metadados, fontes, chunks, embeddings e estado de indexação isolados. |
| FR-005 | RAG interno dos agentes DEVE ter corpus, permissões e ciclo de vida distintos do RAG do cliente. |
| FR-006 | Catálogo DEVE registrar agentes, subagentes, skills, ferramentas, comandos e schemas com versão, owner, permissões, entradas, saídas e dependências. |
| FR-007 | Maestro DEVE acionar workflows declarativos por área; agente não pode ampliar suas próprias permissões. |
| FR-008 | UI DEVE exibir eventos de execução em streaming com reconexão, replay e estado persistido. |
| FR-009 | Cada execução DEVE possuir runId, threadId, estado, versão do workflow, timestamps, checkpoints e eventos. |
| FR-010 | Publicação, envio externo, escrita em terceiros, exclusão e transições críticas DEVEM exigir aprovação humana conforme política. |
| FR-011 | Todo entregável DEVE possuir tipo, projeto, versão, status, conteúdo, fontes/evidências, autor/agente, revisão e exportação. |
| FR-012 | Flowable DEVE integrar via adapter com timeout, retry, circuit breaker, idempotência e fila de reconciliação. ORGANON mantém registro próprio. |
| FR-013 | Infographics DEVE preencher templates com dados/evidências e permitir revisão, versionamento e impressão/exportação. |
| FR-014 | Desk-OS DEVE oferecer fichas imprimíveis/executáveis com agentes, skills, comandos, rotinas, workflows e permissões. |
| FR-015 | Classroom DEVE suportar cliente, turma, participantes, sessões, materiais, tarefas, presença/progresso e artefatos. |
| FR-016 | Alterações relevantes DEVEM registrar ator, origem, projeto, recurso, ação, resultado e timestamp. DONE/VERIFIED exige evidência conforme ADR-0002. |
| FR-017 | Rotas antigas DEVEM continuar funcionando por alias/redirect até os testes de paridade aprovarem a migração. |

## 8. Modelo de associações

~~~mermaid
erDiagram
  TENANT ||--o{ CLIENT : owns
  CLIENT ||--o{ PROJECT : contains
  PROJECT ||--o{ DOCUMENT : sources
  DOCUMENT ||--o{ DOCUMENT_VERSION : versions
  PROJECT ||--o{ RAG_COLLECTION : scopes
  RAG_COLLECTION ||--o{ RAG_CHUNK : indexes
  AREA ||--o{ WORKFLOW : groups
  WORKFLOW ||--o{ WORKFLOW_VERSION : versions
  WORKFLOW_VERSION ||--o{ AGENT_BINDING : invokes
  AGENT ||--o{ AGENT_SKILL : has
  SKILL ||--o{ AGENT_SKILL : assigned
  TOOL ||--o{ AGENT_TOOL : grants
  AGENT ||--o{ AGENT_TOOL : uses
  PROJECT ||--o{ RUN : executes
  WORKFLOW_VERSION ||--o{ RUN : starts
  RUN ||--o{ RUN_EVENT : emits
  RUN ||--o{ CHECKPOINT : persists
  RUN ||--o{ APPROVAL : requests
  PROJECT ||--o{ ARTIFACT : produces
  RUN ||--o{ ARTIFACT : generates
  ARTIFACT ||--o{ ARTIFACT_VERSION : versions
  CLIENT ||--o{ CLASSROOM : has
  CLASSROOM ||--o{ SESSION : schedules
~~~

### Regras

- tenantId obrigatório em entidades de clientes.
- projectId obrigatório para documentos, RAG, runs e artefatos do projeto.
- Catálogo de agentes/skills/tools pode ser global; bindings, grants e configurações são escopados.
- Agentes recebem grants mínimos por projeto/run.
- Artefato aponta para run e fontes, mas persiste após o run terminar.
- Cliente não lê RAG interno privado dos agentes; agente só consulta RAG cliente quando autorizado.

## 9. Streaming e runtime

Separar:
1. Control plane: catálogo, permissões, seleção de agente/skill/workflow, estado e aprovação.
2. Execution plane: runtime existente e adapters; preservar XState/workflows atuais enquanto se verifica integração LangGraph.
3. Presentation plane: stream de eventos, timeline, logs, progresso e artefatos.

Não declarar LangGraph como runtime já instalado. Primeiro inventariar dependências e código. Se adotado, introduzir adapter e contratos versionados. Checkpointer persiste estado de execução; store pode manter memória de longo prazo conforme backend aprovado. Validar limites de CPU, memória, duração e execução do Worker antes de hospedar tarefas longas.

Envelope mínimo:

~~~ts
type RunEvent = {
  eventId: string;
  runId: string;
  tenantId: string;
  projectId: string;
  sequence: number;
  type:
    | "run.started" | "step.started" | "message.delta"
    | "tool.requested" | "approval.required" | "approval.resolved"
    | "step.completed" | "run.completed" | "run.failed"
    | "run.cancelled";
  occurredAt: string;
  actorId?: string;
  stepId?: string;
  payload: Record<string, unknown>;
};
~~~

Não enviar secrets, documentos completos ou dados de outro tenant no payload.

## 10. UIX — composição obrigatória

Toda tela declara route → template → patterns → @organon/ui components → states → story.

| Tela | Template | Composição | Estados |
|---|---|---|---|
| Dashboard de áreas | home | AppShell, PageHeader, GettingStarted, Grid/Card | loading, empty, error, ready, unauthorized |
| STS5 | workspace | WorkspaceHeader, TechniqueHeader, PipelineStepper, RegionGrid, WorkspaceFooter | idle, queued, running, approval, completed, failed, cancelled |
| Diagnóstico | workspace/detail | PageHeader, Tabs, Form, EvidenceTag, RegionViz | draft, processing, review, approved |
| Desk-OS | docs/workspace | Tabs, Card, Table, print layout | draft, ready, printed, archived |
| Second Brain | docs/list | PageHeader, FilterBar, Table, FileDrop | uploading, indexing, indexed, failed |
| Infographics | list/detail | Grid, Card, Tabs, Diagram, EvidenceTag | draft, generating, review, published |
| Studio | workspace | WorkspaceHeader, cards, timeline | active, paused, completed |
| Classroom | workspace | tabs, schedule, progress cards | planned, active, completed |

Regras: reutilizar componentes existentes; justificar novos por lacuna comprovada; tokens somente em packages/design-system; componentes somente em packages/ui; sem CSS arbitrário nos apps. Exigir acessibilidade AA, teclado, foco, loading, empty, error e reduced motion. Registrar stories e executar pnpm showroom:check.

## 11. SRS — contratos de API propostos

Endpoints abaixo são contratos-alvo, não afirmação de que já existem.

| Método | Endpoint | Função |
|---|---|---|
| GET | /api/v1/areas | Áreas disponíveis |
| GET | /api/v1/clients/:clientId/projects | Projetos autorizados |
| GET/POST | /api/v1/projects/:projectId/documents | Documentos/upload |
| POST | /api/v1/projects/:projectId/rag/index | Solicitar indexação |
| GET | /api/v1/projects/:projectId/rag/search | Recuperação contextual |
| GET | /api/v1/agents | Catálogo autorizado |
| GET | /api/v1/skills | Catálogo de skills |
| POST | /api/v1/runs | Criar execução |
| GET | /api/v1/runs/:runId | Estado/metadados |
| GET | /api/v1/runs/:runId/events | Stream/replay |
| POST | /api/v1/runs/:runId/approvals/:approvalId | Decisão humana |
| POST | /api/v1/runs/:runId/cancel | Cancelar execução |
| GET/POST | /api/v1/projects/:projectId/artifacts | Artefatos |
| POST | /api/v1/projects/:projectId/flowable/processes | Adapter Flowable |
| GET | /api/v1/classrooms/:classroomId/sessions | Sessões |

Cada contrato precisa de Zod schema, auth, autorização, validação tenant, idempotência em escrita, erros normalizados e testes. Reutilizar /api/v1 atual; não criar API paralela.

## 12. DEVINSTALL — dependências e instalação

Inventariar antes de instalar. Executar um comando de instalação por vez; validar lockfile, build e testes antes do próximo.

| Ordem | Capacidade | Opção | Verificação prévia |
|---|---|---|---|
| 0 | Router/UI/runtime | Reutilizar dependências do monorepo | manifests, lockfile e código |
| 1 | Streaming | APIs nativas ReadableStream/SSE se compatíveis | Worker adapter, reconexão e replay |
| 2 | Schemas | Reutilizar Zod instalado | schemas e versionamento |
| 3 | RAG | Reutilizar pipeline atual se existir; escolher vector store após inspeção | embeddings, isolamento, custo e retenção |
| 4 | Runtime agentes | Preservar runtime; avaliar LangGraph via adapter | TS/Python, hosting e persistência |
| 5 | Persistência | Reutilizar database; avaliar PostgreSQL/Neon por ADR | D1, migrações, volume e transações |
| 6 | Execução durável | Avaliar Durable Objects/Workflows | limites Workers, idempotência e recuperação |
| 7 | BPM | Flowable via API/adapter | versão, endpoints, auth, filas e retries |
| 8 | Observabilidade | Reutilizar logs; avaliar LangSmith | redaction, tags tenant, retenção e custo |

Documentação oficial:
- React Router routing: https://reactrouter.com/start/framework/routing
- Cloudflare React Router: https://developers.cloudflare.com/workers/framework-guides/web-apps/react-router/
- Cloudflare React + Vite: https://developers.cloudflare.com/workers/framework-guides/web-apps/react/
- Cloudflare Vite plugin: https://developers.cloudflare.com/workers/vite-plugin/
- LangGraph persistence: https://docs.langchain.com/oss/javascript/langgraph/persistence
- LangGraph checkpointers: https://docs.langchain.com/oss/javascript/langgraph/checkpointers
- LangChain agents: https://docs.langchain.com/oss/python/langchain/agents
- LangChain tools: https://docs.langchain.com/oss/javascript/langchain/tools
- Claude Code skills: https://code.claude.com/docs/en/skills
- Claude Code hooks: https://code.claude.com/docs/en/hooks
- Claude Code overview: https://code.claude.com/docs/en/features-overview

## 13. Plano determinístico para Claude Code

### Fase 0 — Read-only discovery
1. Ler CLAUDE.md, AGENTS.md, BUILD-PLAN, ADRs e migration matrix.
2. Ler apps/web/app/routes.ts, route modules, loaders/actions, workers, API e schemas.
3. Inventariar manifests/lockfiles e dependências de cada workspace.
4. Verificar rotas, templates, stories e testes.
5. Para cada URL, identificar repositório Git, owner, licença, branch e commit.
6. Mapear rotas, features, dados, APIs, jobs, agentes, runtime, integrações, secrets (nomes apenas) e testes.
7. Entregar relatório de paridade; não alterar código.

### Fase 1 — Contratos e ADRs
1. Resolver URL C duplicada (Desk-OS B/C).
2. Confirmar repositórios-fonte e autorização de clonagem.
3. Aprovar rota canônica, aliases e política de autenticação.
4. Definir tenant/client/project context e matriz de permissões.
5. Definir envelope de streaming, persistência, replay e cancelamento.
6. Registrar ADRs de runtime, RAG, Flowable e dados.

### Fase 2 — Shell e navegação
1. Criar registro tipado de áreas.
2. Implementar dashboard /hub com menu por área.
3. Integrar /sts5 sem remover /polis/dashboard.
4. Criar aliases compatíveis e atualizar route registry.
5. Gerar route matrix via pnpm showroom:catalog.

### Fase 3 — Migração por domínio
1. Runtime/toolbar e workflows.
2. STS5 workspace.
3. Diagnóstico + Flowable adapter.
4. Desk-OS A/B/D (C como alias até confirmação).
5. Second Brain/RAG cliente.
6. Infographics.
7. Client Studio.
8. Classroom.

Cada domínio migra com testes de paridade antes de desativar fonte antiga.

### Fase 4 — Qualidade
Executar scripts existentes:

~~~bash
pnpm showroom:check
pnpm check-types
pnpm guard
pnpm ds:gate
pnpm test
pnpm build
~~~

Depois executar Playwright/e2e, axe, isolamento tenant, streaming/reconnect, replay, idempotência, retry, Flowable indisponível e regressão visual.

### Fase 5 — Rollout
- Deploy em preview.
- Validar com projeto de teste sem dados sensíveis.
- Habilitar por feature flag/área.
- Comparar com fonte original.
- Migrar usuários/dados somente após aprovação.
- Manter URLs antigas durante estabilização.
- Desligamento de Workers antigos exige aprovação humana e evidência de paridade.

## 14. Critérios de aceite — Gherkin

~~~gherkin
Feature: Navegação ORGANON unificada
  Scenario: Seleção de área
    Given usuário autenticado com permissão STS5
    When abre /hub
    Then vê STS5 no dashboard
    And ao selecionar navega para /sts5

Feature: Isolamento de cliente
  Scenario: Bloquear acesso cruzado
    Given usuário vinculado ao projeto A
    When solicita documento, RAG, run ou artefato do projeto B
    Then API responde 403 ou 404 conforme política
    And não revela conteúdo

Feature: Streaming
  Scenario: Acompanhar workflow
    Given run autorizado em execução
    When abre o stream
    Then recebe eventos ordenados por sequence
    And reconecta recuperando eventos perdidos

Feature: Persistência durável
  Scenario: Retomar após interrupção
    Given run com checkpoint persistido
    When worker ou conexão é interrompido
    Then estado permanece recuperável
    And retomada não duplica efeitos externos

Feature: Aprovação humana
  Scenario: Ação externa pendente
    Given agente solicita ação externa
    When aprovação não foi concedida
    Then ação externa não é executada
    And interface mostra motivo e dados da decisão

Feature: Compatibilidade
  Scenario: Alias legado
    Given rota legada marcada para migração
    When usuário abre URL antiga
    Then é direcionado à rota canônica
    And contexto autorizado é preservado
~~~

Gate de paridade por fonte:
- [ ] Rotas inventariadas.
- [ ] Ações e estados mapeados.
- [ ] APIs e contratos identificados.
- [ ] Dados/migrações reconciliados.
- [ ] Permissões e isolamento testados.
- [ ] UI reconstruída com templates/tokens ORGANON.
- [ ] Artefatos/exportação testados.
- [ ] Testes automatizados aprovados.
- [ ] Diferenças intencionais aprovadas pelo proprietário.

## 15. Riscos e decisões pendentes

| ID | Risco/decisão | Tratamento |
|---|---|---|
| R-01 | URLs públicas não revelam repositórios-fonte | Obter owner/repo/branch/commit e autorização |
| R-02 | Desk-OS C repete URL B | Confirmar alias ou URL incorreta |
| R-03 | /dashboard pode conflitar | /hub permanece canônica; alias após verificar route config |
| R-04 | Runtime pode não ser LangGraph | Não instalar/substituir antes de inventário e ADR |
| R-05 | RAG pode cruzar clientes | Escopo tenant/projeto e testes negativos |
| R-06 | Streaming pode perder eventos | Persistir eventos e replay por sequence/cursor |
| R-07 | Flowable pode ficar indisponível | Outbox/fila, retry e estado durável ORGANON |
| R-08 | Tokens de origem podem divergir | Mapear semântica para tokens existentes; exceção via ADR |
| R-09 | CLEMA tem DS próprio | Preservar legado; criar experiência integrada com DS ORGANON |
| R-10 | Contadores de fases/tarefas/entregáveis podem divergir | Reconciliar catálogo/código antes de alterar contratos |

Decisões do proprietário:
1. Confirmar URL correta da tela Desk-OS C.
2. Fornecer repositórios Git das aplicações-fonte ou acesso às organizações.
3. Confirmar /hub como dashboard canônico e /dashboard como possível alias.

## 16. Limites desta entrega documental

- Não foram clonados repositórios externos: URLs fornecidas são deployments Cloudflare, não URLs Git.
- Não foram instaladas dependências.
- Não foram alterados módulos de aplicação, banco, rotas ou secrets.
- Não foi afirmada paridade funcional das aplicações de origem.
- Rotas e endpoints novos são propostas até inspeção dos fontes.
- Implementação deve seguir BUILD-PLAN e CLAUDE.md.

## 17. Definition of Done deste handoff

- [x] Repositório ORGANON identificado e inspecionado.
- [x] Branch de trabalho isolada criada.
- [x] Templates e inventário UIX consultados.
- [x] Rotas de origem e destinos propostos documentados.
- [x] 5W2H, JTBD, FRD, associações, SRS, DEVINSTALL e gates incluídos.
- [ ] Repositórios-fonte externos identificados/acessíveis.
- [ ] Paridade funcional concluída.
- [ ] Implementação, testes e preview aprovados.
