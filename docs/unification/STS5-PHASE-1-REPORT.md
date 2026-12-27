# STS5 · Fase 1 — Contratos, shell e áreas

| Campo | Valor |
|---|---|
| Handoff | ORGANON-STS5-UNIFIED-APP-001 |
| Tarefas | F1.1 a F1.5 |
| Data | 2026-12-27 |
| Branch | `claude/sts5-route-integration-20261227` |
| Publicado em produção | Não. Preview e publicação são da Fase 5 |
| Estado | Aprovada pelo dono em 2026-12-27. Segue na [Fase 2](STS5-PHASE-2-REPORT.md) |

## 1. O que mudou

```mermaid
flowchart LR
  R["layouts/areas.ts<br/>registro único: 16 áreas"] --> N["Navegação"]
  R --> B["Busca ⌘K"]
  R --> H["/hub · Escolha uma área"]
  P["Papel da sessão"] --> N & B & H
  H --> S["/sts5<br/>6 domínios"]
  S --> W["/polis/dashboard<br/>sem mudança"]
  U["/projects/:projectId"] --> T["Nome do projeto no topo"]
```

- **8 áreas abertas** e **8 planejadas**. A planejada não tem endereço nem link.
- O filtro por papel só esconde. Quem nega é o loader de cada rota.

## 2. Tarefas

| TASK_ID | OWNER | TARGET_PATH | Resultado | Evidência |
|---|---|---|---|---|
| F1.1 | orquestrador | `docs/decisions/` | [ADR-0008](../decisions/ADR-0008-runtime-xstate.md) XState, [ADR-0009](../decisions/ADR-0009-data-d1.md) D1, [ADR-0010](../decisions/ADR-0010-streaming-sse.md) SSE | Limites da Cloudflare lidos na fonte |
| F1.2 | shell | `apps/web/app/routes/hub/`, `app/layouts/areas.ts` | O hub mostra só o que o papel pode abrir | `hub.test.tsx` |
| F1.3 | shell | `apps/web/app/routes/sts5/` | `/sts5` abre com os seis domínios e avisa que o workspace é demonstração | `sts5.test.tsx`, stories `Sts5` e `Sts5SemAcesso` |
| F1.4 | shell | `apps/web/app/layouts/app-layout.tsx` | O topo mostra o projeto só se o loader da rota o autorizou | `app-layout.test.tsx`, `flows.spec.ts` |
| F1.5 | qa | `tests/`, `apps/web/test/` | Rotas antigas respondem; sem acesso, o loader dá 403 | `routes.spec.ts`, `isolation.spec.ts` |

**SOURCE_PATH:** nenhum código veio de `legacy/**` nem de outro repositório. **DEPENDENCIES:** nenhuma nova. **BLOCKERS:** nenhum para esta fase.

### Sem acesso: o que acontece

| Quem | Página `/sts5` | API |
|---|---|---|
| Equipe | 200 | 200 |
| Convidado | O portão atual leva ao studio dele (302), antes da página. Se passasse, o loader daria 403 | 403 |
| Sem sessão | Login | 401 |

**Fato:** o plano pedia 403 para papel sem acesso. No navegador, o convidado recebe o desvio que já existia em todas as páginas. Mudar isso mudaria rotas antigas, então ficou como estava.

## 3. Verificações

| TEST_COMMAND | TEST_RESULT |
|---|---|
| `pnpm guard`, `ds:gate`, `showroom:check`, `test:infra` | Passaram |
| `pnpm check-types`, `pnpm build` | Passaram |
| `pnpm test` | 615 passaram, 1 pulado (já era pulado) |
| `pnpm e2e` (1440, 1024 e 390; inclui axe) | 325 passaram, 0 falharam, 17 pulados |
| `pnpm showroom:test` | 362 passaram. Uma rodada anterior teve 4 falhas por tempo esgotado, enquanto outro build regravava os arquivos servidos (causa provável); a suíte inteira foi repetida sozinha |
| Olhar as telas em 390 e 1440, claro e escuro | Um defeito achado e corrigido: o nome do projeto empurrava o sino para fora em 390. Agora há teste |

**Pulados no e2e:** 14 testes que rodam em um só tamanho de tela e foram pulados nos outros dois; 3 do protótipo CleanSea, que depende do `unpkg.com`, bloqueado neste ambiente.
**Não executado:** regressão visual (`showroom:visual`) e aparelho real. O ambiente usou Node 22; o CI usa Node 24.

## 4. Mudanças visíveis em telas antigas

| Tela | Mudança |
|---|---|
| `/hub` | Ganhou "Escolha uma área" no alto. Os grupos de rotas continuam abaixo; o contador diz "grupos" |
| Menu lateral | Ganhou STS5. No celular, STS5 fica em "Mais" |
| Projeto | O nome aparece no topo |
| Studio do convidado | O menu mostra só POLIS e Apresentação. Antes mostrava áreas que o devolviam ao studio |

## 5. Pendências

| Item | Quando |
|---|---|
| Contexto de **cliente**: não existe cliente nem membro no banco (N03) | Fase 2, antes de dado real |
| Execuções, eventos, checkpoints e retomada | Fase 2 |
| Contrato Flowable: versão, endereço e credencial (P08) | Fase 2, depende do dono |
| Tela C do Desk-OS (P05), fonte do LOOP (N08), nome da 5ª área (N07), branch de marca (N05) | Até a Fase 3, depende do dono |

## 6. Como voltar

Reverter o commit desta fase. Não há migração, variável nem dependência nova.
