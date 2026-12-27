# STS5 · Fase 3 — Workspaces

| Campo | Valor |
|---|---|
| Handoff | ORGANON-STS5-UNIFIED-APP-001 |
| Data | 2026-12-27 |
| Branch | `claude/sts5-route-integration-20261227` |
| Publicado em produção | Não |

```mermaid
flowchart LR
  A["F3.1 STS5<br/>aprovada em 2026-12-27"] --> B["F3.2 Diagnóstico<br/>entregue, aguarda conferência"] --> C["F3.3 Desk-OS"] --> D["F3.4 Second Brain"]
  D --> E["F3.5 Infographics"] --> F["F3.6 Client Studio"] --> G["F3.7 Classroom"] --> H["F3.8 Maestro"]
```

Cada rota só começa depois da conferência do dono sobre a anterior.

## F3.1 — Workspace STS5

```mermaid
flowchart LR
  T["/sts5?projeto="] --> D["6 domínios<br/>15 atividades"]
  D -->|comando| S["StudyService<br/>revisão + auditoria"]
  S --> M[("project_models<br/>SYS-01")]
  M --> W["Workflow sts5-package"]
  W -->|pessoa aprova| E["E8 · Pacote STS5"]
```

Decisões e limites: [ADR-0012](../decisions/ADR-0012-sts5-study.md).

| TASK_ID | OWNER | TARGET_PATH | OUTPUT | ACCEPTANCE_CRITERIA → EVIDENCE |
|---|---|---|---|---|
| F3.1.1 | services | `packages/abap-core/src/domain/sts5/` | Estudo, laços, simulação, 12 pontos, comandos | Regras puras e contratos → `tests/unit/sts5.test.ts` |
| F3.1.2 | services | `packages/abap-core/src/server/studies.ts`, `api/runs-routes.ts` | Gravação com revisão e auditoria; 2 rotas em `/api/v1` | Escritas simultâneas não se perdem → `studies.test.ts` |
| F3.1.3 | services | `packages/abap-core/src/server/runs/registry.ts` | Workflow `sts5-package` | Só grava o E8 depois da aprovação → `studies.test.ts` |
| F3.1.4 | shell | `apps/web/app/routes/sts5/` | Visão geral e seis domínios | Do problema ao E8 pela tela → `sts5.spec.ts` |
| F3.1.5 | abap-screens | `apps/web/app/routes/projects/` | Prévia do E8; estudo na lista de modelos | A pessoa vê o que aprova → `sts5.spec.ts` |
| F3.1.6 | showroom | `apps/showroom/` | 6 telas do estudo e 1 do pacote, com dados fictícios | `showroom:check`, `showroom:test` |

**INPUT:** ADR-0008 a 0011 e a seção 6 da arquitetura STS5. **SOURCE_PATH:** nenhum código veio de `legacy/**` nem de outro repositório. **DEPENDENCIES:** nenhuma externa nova. Nenhuma migração nova.

### Verificações

| TEST_COMMAND | TEST_RESULT |
|---|---|
| `pnpm guard`, `ds:gate`, `showroom:check`, `test:infra` | Passaram |
| `pnpm check-types`, `pnpm build` | Passaram |
| `pnpm test` | 664 passaram, 1 pulado (já era pulado). Um teste esperava um texto antigo; ele foi corrigido e o pacote inteiro rodou de novo |
| `pnpm e2e` (1440, 1024 e 390; inclui axe) | 430 passaram, 0 falharam, 35 pulados (27 já eram; 8 são os testes novos, que rodam em um só viewport) |
| `pnpm showroom:test` | 373 passaram |
| Olhar as telas em 390 e 1440, claro e escuro | Ver abaixo |

**Corrigido ao olhar e testar as telas:**
- No diagrama causal, um "−" ficava escondido atrás de um "+".
- Depois de um conflito, a tela não trazia o texto novo, e a pessoa não conseguia salvar.
- Alguns erros de campo sairiam em inglês.

**Não executado:** produção, D1 remoto, regressão visual (`showroom:visual`), aparelho real e carga.

### BLOCKERS e pendências

| Item | Situação | Quem |
|---|---|---|
| Migração `0008` no D1 remoto | MUST ser aplicada antes do deploy (Fase 5) | Dono autoriza |
| Item não se edita, só se remove e adiciona de novo | Limite desta versão | Conferência do dono |
| Demora das ligações | Aparece no diagrama; não entra na simulação | Conferência do dono |
| Mapa com muitas ligações | Pode sobrepor traços; a tela avisa e a tabela mostra todas | — |
| P08 Flowable, provedor de IA, acesso de membro do cliente | Sem mudança desde a Fase 2 | Dono |

### Como voltar
Hoje, reverter o commit basta: nada foi publicado. Depois da publicação, IF houver estudos gravados, THEN o código anterior falha ao abrir os modelos desses projetos, porque não conhece o tipo `system`. Nesse caso, a volta MUST manter a leitura desse tipo ou guardar os estudos antes.

## F3.2 — Diagnóstico AS-IS e TO-BE

```mermaid
flowchart LR
  Q["Perguntas<br/>/models/DIAG-NN"] -->|trazer| A["AS-IS<br/>/diagnostico/DIAG-NN/as-is"]
  A --> B["TO-BE<br/>calculado"]
  B --> R["Resultado<br/>hoje × depois"]
  R --> X["Arquivo BPMN 2.0"]
  R -->|pessoa aprova| E["E3 e E4"]
  B -->|publicar| F["Flowable 8.0.0<br/>/diagnostico/DIAG-NN/execucao"]
```

Decisões e limites: [ADR-0013](../decisions/ADR-0013-process-design.md) e [ADR-0014](../decisions/ADR-0014-flowable.md).

| TASK_ID | OWNER | TARGET_PATH | OUTPUT | ACCEPTANCE_CRITERIA → EVIDENCE |
|---|---|---|---|---|
| F3.2.1 | services | `packages/abap-core/src/domain/process/` | Etapas, mudanças, cálculo do TO-BE, números, BPMN | Nenhuma ligação solta → `tests/unit/process.test.ts` |
| F3.2.2 | services | `packages/abap-core/src/server/models.ts`, `api/runs-routes.ts` | Gravação sem perda; 3 rotas em `/api/v1` | Respostas e etapas simultâneas → `tests/integration/process.test.ts` |
| F3.2.3 | services | `packages/abap-core/src/server/runs/registry.ts` | Workflows `as-is-package` e `to-be-package` | Só gravam depois da aprovação → `process.test.ts` |
| F3.2.4 | abap-screens | `apps/web/app/routes/projects/` | Lista, visão geral, AS-IS, TO-BE e resultado | Das respostas ao E4 pela tela → `diagnostico.spec.ts` |
| F3.2.6 (P0) | services | `packages/abap-core/src/server/{flowable,processes}.ts` | Adapter: publicar, iniciar, decidir, cancelar, repetir | Motor real, queda e resposta perdida → `tests/integration/flowable.test.ts` |
| F3.2.7 (P0) | abap-screens | `apps/web/app/routes/projects/components/process/Execution.tsx`, `apps/web/workers/app.ts` | Parte **Execução** e relógio do Worker | Caso completo pela tela → `diagnostico.spec.ts` |
| F3.2.5 | showroom | `apps/showroom/` | 9 telas com dados fictícios | `showroom:check`, `showroom:test` |

**INPUT:** handoff A03 e o questionário que já existia. **SOURCE_PATH:** nada veio de `legacy/**`. O adapter segue o contrato do Flowable do ORGANON PME, reescrito para o D1. **DEPENDENCIES:** nenhum pacote novo. Flowable 8.0.0, que já existe. Migração nova: `0009_processes.sql`.

### Verificações

| TEST_COMMAND | TEST_RESULT |
|---|---|
| `pnpm guard`, `ds:gate`, `showroom:check`, `test:infra` | Passaram |
| `pnpm check-types`, build do app e do Showroom | Passaram |
| `pnpm test` | 712 passaram, 1 pulado (já era pulado) |
| `pnpm e2e` (1440, 1024 e 390; inclui axe) | 448 passaram, 0 falharam, 47 pulados (35 já eram; 12 são os testes novos, que rodam em um só viewport) |
| `pnpm showroom:test` | 382 passaram |
| `flowable.test.ts` no Flowable 8.0.0 real, em contêiner local | 10 de 10. Os mesmos 10 passam no motor simulado |
| Motor parado pela tela, depois religado sem tela aberta | O pedido ficou salvo. O relógio do Worker entregou em 9 s |
| Ler os dois arquivos BPMN com `bpmn-moddle` 9 (fora do repositório) | 0 avisos |

**Corrigido ao olhar e testar as telas:**
- O caminho do "não" passava por trás de outras caixas.
- O nome longo de uma etapa era cortado no diagrama e falhava na acessibilidade.
- A visão BPMN avisava, sem motivo, que o início e o fim estavam fora do desenho.
- Dois testes de execuções supunham um só entregável no projeto. Agora eles olham a linha do E5.

**Não executado:** produção, D1 remoto, motor de produção, regressão visual, aparelho real e carga.

### BLOCKERS e pendências

| Item | Situação | Quem |
|---|---|---|
| Segredos `FLOWABLE_*` no Worker `organon` | P08 resolvida: o motor já existe. Falta copiar o acesso para este Worker | Autorização do dono |
| Automação das etapas automáticas | Hoje uma pessoa confirma | Rota futura |
| Documentos → RAG → etapas | F3.4 | — |
| Infográficos do processo | F3.5 | — |
| Repetição de laços na conta de tempo | Não entra; a tela avisa | Conferência do dono |

### Como voltar
Reverter os commits basta: nada foi publicado. O código anterior ignora a seção `design`, mostra o diagrama antigo e não usa as três tabelas novas.
