# STS5 · Fase 2 — Infraestrutura compartilhada

| Campo | Valor |
|---|---|
| Handoff | ORGANON-STS5-UNIFIED-APP-001 |
| Tarefas | F2.1 a F2.7 |
| Data | 2026-12-27 |
| Branch | `claude/sts5-route-integration-20261227` |
| Publicado em produção | Não. A migração `0008` também não foi aplicada no banco remoto |
| Estado | Entregue. Aguarda a conferência do dono para abrir a Fase 3 |

## 1. O que mudou

```mermaid
flowchart LR
  T["Tela<br/>/projects/:id/runs"] -->|Executar| A["/api/v1/runs"]
  A --> S["RunService<br/>XState + reserva"]
  S --> K["Skill<br/>contrato Zod"]
  S -->|1 lote| D[("D1<br/>eventos · estado · checkpoint")]
  D -->|SSE · Last-Event-ID| T
  T -->|pessoa aprova| S
  S --> E["Entregável<br/>E5 v1, com fontes"]
```

Decisões e limites: [ADR-0011](../decisions/ADR-0011-recorded-runs.md).

## 2. Tarefas

| TASK_ID | OWNER | TARGET_PATH | OUTPUT | ACCEPTANCE_CRITERIA → EVIDENCE |
|---|---|---|---|---|
| F2.1 | services | `packages/database/` | Migração `0008_runs`: 9 tabelas novas, nenhuma antiga alterada | Banco vazio recebe as 25 tabelas → `migrations.test.ts` |
| F2.2 | workflows | `packages/workflows/src/run/` | Estados em XState, eventos, filtro de dado sensível | Só existem 10 mudanças de estado → `run.test.ts` |
| F2.3 | services | `packages/abap-core/src/server/runs/` | Execução, checkpoint, retomada, cancelamento, aprovação | Executor morto retoma sem repetir etapa; 10 executores rodam a etapa uma vez → `runs.test.ts` |
| F2.4 | services | `packages/abap-core/src/server/runs/registry.ts` | Catálogo de agentes, skills, ferramentas e workflows reais | Ferramenta sem permissão impede o app de subir → `runs.test.ts` |
| F2.5 | services | `.../server/{clients,deliverables}.ts`, `.../domain/deliverables/` | Clientes, membros, catálogo E1–E16 e versões | Vínculo trava após a primeira execução; excluir um projeto não toca o outro → `runs.test.ts` |
| F2.6 | services | `.../server/api/runs-routes.ts`, `runs/stream.ts` | 22 rotas em `/api/v1`, com SSE | Convidado e anônimo recebem 403; token não aprova → `runs.test.ts`, `isolation.spec.ts` |
| F2.7 | abap-screens | `apps/web/app/routes/projects/$projectId.runs*.tsx` | Lista, execução ao vivo, aprovação, retomada | Conexão cortada de verdade volta com o evento seguinte → `runs.spec.ts` |

**INPUT:** ADR-0008 a 0010 e seções 6 a 10 do handoff. **SOURCE_PATH:** nenhum código veio de `legacy/**` nem de outro repositório. **DEPENDENCIES:** nenhuma externa nova; `@organon/abap-core` passou a usar `@organon/workflows`.

## 3. Verificações

| TEST_COMMAND | TEST_RESULT |
|---|---|
| `pnpm guard`, `ds:gate`, `showroom:check`, `test:infra` | Passaram |
| `pnpm check-types`, `pnpm build` | Passaram |
| `pnpm test` | 647 passaram, 1 pulado (já era pulado) |
| `pnpm e2e` (1440, 1024 e 390; inclui axe) | 342 passaram, 0 falharam, 27 pulados (17 já eram; 10 são os testes novos, que rodam em um só viewport) |
| `pnpm showroom:test` | 366 passaram |
| Olhar as telas em 390 e 1440, claro e escuro | Corrigidos: etapa que espera a pessoa parecia estar processando; título longo quebrava a lista em 390 |

**Fato:** a primeira versão do teste de queda passava sem derrubar nada, porque o modo offline do navegador mantém aberto um SSE já iniciado. O teste agora corta a conexão com um intermediário local.

**Não executado:** produção, D1 remoto, regressão visual (`showroom:visual`), aparelho real e carga com muitas telas abertas.

## 4. BLOCKERS e pendências

| Item | Situação | Quem |
|---|---|---|
| P08 Flowable | Sem código nesta fase. Falta versão, endereço e credencial | Dono |
| N03 cliente no banco | Resolvido. Falta dizer se membro de cliente ganha acesso ao app | Dono |
| 12 agentes do POLIS | Continuam demonstração. Precisam de provedor de IA e orçamento | Dono |
| Retomada automática | Hoje é um botão. Decidir junto com o primeiro agente demorado | Fase 3 |
| Aprovar rascunho enviado pela API | Não existe. Só a execução grava versão aprovada | Fase 3 |
| Migração `0008` no D1 remoto | MUST ser aplicada antes do deploy: `/projects` conta as tabelas novas | Fase 5 |

## 5. Como voltar
Reverter o commit basta: nada foi publicado. Depois da publicação, o código anterior funciona com as tabelas novas no banco, porque nenhuma tabela antiga mudou. A exceção: ele não consegue excluir um projeto que já tenha execuções.
