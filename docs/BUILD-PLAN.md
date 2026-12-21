# BUILD-PLAN — fusão ORGANON

| Campo | Valor |
|---|---|
| Estado | Onda 0 concluída · sementes e contratos prontos · **execução simultânea** (todos os agentes de uma vez) |
| Autoridade | [ADR-0001](decisions/ADR-0001-organon-design-system.md) · [ORGANON-UNIFICATION-001](unification/ORGANON-UNIFICATION-001.md) |
| Coordenador | Conversa principal (Claude Code). Subagentes não despacham subagentes |
| Branch | `claude/affectionate-darwin-uhlhmc` (cada agente trabalha num worktree; o coordenador integra) |

## 0. Modelo de execução: simultâneo, não onda a onda

As ondas abaixo indicam **dependência lógica**, não espera. Todos os agentes rodam ao mesmo tempo porque:
1. **Sementes funcionais** já existem: `@organon/design-system` (tokens do SOT + DS-1/2) e `@organon/ui` (23 primitivas do SOT). Quem consome não espera o dono.
2. **Contratos congelados** em `docs/contracts/` (tokens, ui-api, routes, services): cada agente codifica contra a interface, não contra a implementação do outro.
3. **Caminhos exclusivos** por agente (tabela §3): não há conflito de escrita.
4. **Integração contínua pelo coordenador**: a cada relatório, une o worktree, roda as verificações, corrige a cola entre pacotes e faz o commit. Os gates G1–G4 viram checagens contínuas.

Arquivos de raiz (`package.json`, `pnpm-lock.yaml`, `turbo.json`, `pnpm-workspace.yaml`) são do coordenador. O lockfile é regenerado na integração.

## 1. Visão geral

```
ONDA 0 ✅  inventário · incorporação Git (legacy/abap 87 commits · legacy/admin-polis 9 commits) · guard
   │
ONDA 1 ──► ds-architect ‖ shell-engineer ‖ services-engineer ‖ qa-auditor          → GATE G1
   │
ONDA 2 ──► ui-builder ‖ services-engineer (API+MCP) ‖ polis-integrator (engine)    → GATE G2
   │
ONDA 3 ──► abap-screens ×3 ‖ polis-integrator (rotas) ‖ mobile-presenter          → GATE G3
   │
ONDA 4 ──► qa-auditor (regressão completa) → deploy coordenado → desligar Workers antigos (pessoa) → GATE G4
```

## 2. Mapa das 8 etapas → ondas

| Etapa | Onda | Estado |
|---|---|---|
| 1 Inventário | 0 | ✅ `docs/unification/migration-matrix.csv` (51 itens) + `DESIGN-SYSTEM-CONSOLIDATION.md` |
| 2 Incorporação Git | 0 | ✅ `git subtree`: ABAP (`92decaf`) e ADMIN_POLIS (`3d4ae28`) com histórico; POLIS site removido |
| 3 Aplicação principal (RR7 + Workers) | 1 | ⬜ |
| 4 Shell e navegação | 1 → 3 | ⬜ |
| 5 Integração ABAP | 2 (serviços) · 3 (telas) | ⬜ |
| 6 Integração POLIS (ADMIN_POLIS: Landing + Dashboard) | 2 (engine) · 3 (rotas) | ⬜ |
| 7 Unificação de serviços | 1 → 2 | ⬜ |
| 8 Validação e substituição | 4 | ⬜ |

A etapa 6 muda em relação à proposta original: o POLIS site (Astro) saiu. O que entra são as páginas Vite/React do ADMIN_POLIS.

## 3. Agentes (definições em `.claude/agents/`)

| Agente | Dono exclusivo de (escrita) | Lê | Entrega |
|---|---|---|---|
| `organon-ds-architect` | `packages/design-system/**` | `legacy/admin-polis/src/styles`, `src/design-system`, CLAUDE.md §4–§9; README do CLEMA | `@organon/design-system`: tokens DTCG, temas, fundamentos, saídas CSS/TS/RN, testes de contraste |
| `organon-ui-builder` | `packages/ui/**` | primitivas, workspace e viz do SOT; padrões móveis do CLEMA | `@organon/ui`: primitives, components, patterns, layouts, charts, docs |
| `organon-shell-engineer` | `apps/web/**`, exceto as pastas de rota das áreas | `legacy/abap/apps/abap/workers`, `react-router.config.ts` | App RR7 + Hono em Workers, layout global, navegação, mapa de rotas |
| `organon-services-engineer` | `packages/{auth,permissions,database,types,abap-core}/**`, `apps/web/workers/**` | `legacy/abap/apps/abap/src/server/**`, `migrations/` | Auth, tokens, permissões, Drizzle/D1, API REST, MCP, com os testes atuais do ABAP |
| `organon-abap-screens` (×3) | `apps/web/app/routes/{_auth,admin,projects,abap}/**` (1 grupo por instância) | `legacy/abap/apps/abap/app/routes/**` | 18 telas do ABAP refeitas com `@organon/ui` |
| `organon-polis-integrator` | `packages/workflows/**`, `apps/web/app/routes/polis/**` | `legacy/admin-polis/src/{workflow,workspace,document,deliverables,presenter,landing,harness}` | Engine XState + YAML como pacote; Landing em `/polis`, Dashboard em `/polis/dashboard` |
| `organon-mobile-presenter` | `apps/mobile/**`, `apps/web/app/routes/apresentacao/**` | `legacy/abap/clients/prj-01-cleansea/reference/**`, `deploy/` | Telas de apresentação mobile do CLEMA reskinadas no SOT; aposenta `@organon/cleansea-tokens` |
| `organon-qa-auditor` | `tests/**`, `.github/workflows/**`, `scripts/ds-audit.mjs`, `scripts/legacy-guard.mjs` | tudo | Gates G1–G4: auditorias, e2e, axe, regressão visual, isolamento, propagação |

**Regra de propriedade:** um caminho tem um único dono por onda. Quem precisa de algo fora do próprio caminho pede ao coordenador, que repassa ao dono.

## 4. Protocolo de coordenação

1. **Contrato antes de código.** Cada onda começa com contratos em `docs/contracts/`:
   - `tokens.md`: nomes dos tokens semânticos (ds-architect, onda 1).
   - `ui-api.md`: props dos componentes (ui-builder, onda 2).
   - `routes.md`: mapa de rotas e loaders (shell-engineer, onda 1).
   - `services.md`: endpoints e permissões (services-engineer, onda 1).
2. **Despacho em paralelo** com `isolation: "worktree"`. Cada agente recebe: tarefa, caminhos de escrita, contratos, critério de aceite.
3. **Relatório obrigatório** de cada agente: arquivos alterados · comandos e saídas · critérios atendidos/falhos · bloqueios · premissas.
4. **Integração:** o coordenador une os worktrees na branch, roda `pnpm build && pnpm test && pnpm check-types && pnpm guard && pnpm ds:audit` e só então faz o commit.
5. **Gate:** o qa-auditor verifica o gate da onda. Gate falho → a onda volta ao agente dono, com a evidência.
6. **Bloqueio:** um agente bloqueado para e relata. Ele não improvisa fora do próprio caminho.

## 5. Tarefas por onda

### Onda 1 — fundação (paralela)

| ID | Agente | Tarefa | Critério de aceite |
|---|---|---|---|
| T1.1 | ds-architect | Converter `tokens.css` do SOT para DTCG (`colors`, `typography`, `spacing`, `radius`, `elevation`, `motion`, `breakpoints`, `viz`) | Cada token tem nível (`observado`/`derivado`/`proposto`) e origem |
| T1.2 | ds-architect | Build: CSS vars + `@theme` Tailwind v4 + TS + React Native | `pnpm --filter @organon/design-system build` gera 4 saídas |
| T1.3 | ds-architect | Temas `light`, `dark`, `mobile` (densidade CLEMA) + DS-1/DS-2 como `proposto` | Contraste AA em todos os pares semânticos (teste) |
| T1.4 | ds-architect | Fundamentos: color, typography, grid, motion, accessibility, dataviz, mobile | 1 arquivo por fundamento, com fonte citada |
| T1.5 | shell-engineer | Substituir `apps/web` (Next) por RR7 + Hono + `@cloudflare/vite-plugin` | `wrangler dev`: `GET /health` → 200 |
| T1.6 | shell-engineer | Mapa de rotas com placeholders (`/`, `/login`, `/admin`, `/projects/:id/*`, `/abap/*`, `/polis`, `/polis/dashboard`, `/apresentacao`) | Todas respondem 200 com título; `docs/contracts/routes.md` |
| T1.7 | services-engineer | Portar `auth` (sessão, senha, Google OAuth, tokens) para `packages/auth` | Testes de auth do ABAP passam no novo local |
| T1.8 | services-engineer | Portar schema Drizzle + migrações para `packages/database` | Migrações aplicam em D1 local vazio |
| T1.9 | qa-auditor | Limiares do `ds:audit` + `guard` no CI; harness de Playwright + axe | CI falha com violação; e2e roda contra `wrangler dev` |

**G1:** T1.1–T1.9 verdes · `@organon/design-system` existe · `/health` 200 · testes de auth e banco passam.

### Onda 2 — componentes e serviços

| ID | Agente | Tarefa | Critério de aceite |
|---|---|---|---|
| T2.1 | ui-builder | Trocar `@repo/ui` por `@organon/ui`; portar as 23 primitivas do SOT | Testes + axe por componente; 0 hex/px locais |
| T2.2 | ui-builder | Componentes novos: Table, Toast, BottomSheet, Tooltip, AppShell móvel | Estados do §4.3 do SOT; toque ≥ 44 |
| T2.3 | ui-builder | Charts: portar `src/viz/*` do SOT para `@organon/ui/charts` | Teste do validador `cld-fluxo-integro` passa |
| T2.4 | services-engineer | API REST (~40 endpoints) e `/mcp` no Worker do `apps/web`, com `authGate` na mesma ordem | Testes de integração do ABAP passam sem mudar o contrato |
| T2.5 | services-engineer | `packages/permissions`: papéis + isolamento por projeto | Acesso cruzado entre projetos → 403 (teste) |
| T2.6 | polis-integrator | `packages/workflows`: schema zod, engine, máquina XState, derive, YAML | Testes do engine do SOT passam no novo local |
| T2.7 | qa-auditor | Teste de propagação: mudar `color.action` → os builds mudam sem editar apps | Hash do CSS muda em todos os consumidores |

**G2:** `@organon/ui` substitui `@repo/ui` · API + MCP no Worker · isolamento comprovado · engine no pacote.

### Onda 3 — telas (paralela por grupo)

| ID | Agente | Tarefa | Critério de aceite |
|---|---|---|---|
| T3.1 | abap-screens #1 | `_auth/login` + `admin/settings` (A-R02, A-R18) | Matriz: critérios das linhas A-R02/A-R18 |
| T3.2 | abap-screens #2 | `projects/*` (A-R04…A-R11, A-R15) | Matriz: critérios das linhas correspondentes |
| T3.3 | abap-screens #3 | `abap/*` (A-R01, A-R03, A-R12…A-R14, A-R16, A-R17) | Idem |
| T3.4 | polis-integrator | Landing em `/polis` e Dashboard em `/polis/dashboard` sobre `@organon/ui` | Paridade funcional com o SOT; mesma máquina de estados |
| T3.5 | mobile-presenter | Apresentação mobile CLEMA (`/apresentacao`, `/roteiro`, shell 390×844) + `apps/mobile` no SOT | 0 tokens próprios; `@organon/cleansea-tokens` removido |
| T3.6 | shell-engineer | Navegação final, menus por papel, `aria-current` | axe sem violações sérias |

**G3:** 51 linhas da matriz com estado "preservada" ou "alteração aprovada" · `ds:audit` sem hex/`style=` nos apps.

### Onda 4 — validação e troca

| ID | Agente | Tarefa | Critério de aceite |
|---|---|---|---|
| T4.1 | qa-auditor | Regressão completa em 1440×900, 1024×768 e 390×844 | Todos os testes verdes |
| T4.2 | qa-auditor | Isolamento entre clientes, permissões em UI e API | Relatório com evidência |
| T4.3 | coordenador | Deploy coordenado (1 Worker) usando as bases D1 atuais | URL publicada e testada |
| T4.4 | **pessoa** | Desligar os Workers antigos (`governance-system`, `abap-manegement`, `polis-landing`, `clema`) após 7 dias sem erro | Registro da decisão |

**G4 = fusão concluída** (critérios do §6).

## 6. Critérios de fusão concluída

- [ ] Um único ponto de entrada (`apps/web`, 1 Worker).
- [ ] ABAP e POLIS (ADMIN_POLIS) no mesmo roteador.
- [ ] Nenhuma aplicação independente precisa ser aberta.
- [ ] Autenticação centralizada (`packages/auth`).
- [ ] Permissões no frontend e no backend (`packages/permissions`).
- [ ] Componentes compartilhados com fonte única (`@organon/ui`; `pnpm guard` verde).
- [ ] Funcionalidades preservadas ou alterações aprovadas (matriz).
- [ ] Build e deploy coordenados (Turborepo + 1 Worker).
- [ ] Dados de clientes isolados (teste 403).
- [ ] Regressão comprovada (onda 4).

## 7. Decisões pendentes

| ID | Decisão | Dono | Bloqueia |
|---|---|---|---|
| DS-1, DS-2, DS-3 | ✅ aprovados (2026-12-21) | dono | — |
| P-1 | O novo Worker usa as bases D1 de produção atuais? | dono | T4.3 |
| P-2 | Registrar ADRs de alinhamento nos repositórios de origem? | dono | nada (recomendado) |

## 8. Itens transitórios (registrados)

| Item | Sai em |
|---|---|
| `packages/cleansea-tokens` (lê `legacy/abap`) | T3.5 |
| `apps/web` Next + `apps/docs` (starter) | T1.5 |
| `@repo/ui` | ✅ removido (semente `@organon/ui`) |
| `apps/docs` (starter) | ✅ removido |
