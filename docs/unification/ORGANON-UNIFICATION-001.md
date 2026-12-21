# ORGANON-UNIFICATION-001 — Auditoria e matriz de migração

| Campo | Valor |
|---|---|
| Estado | **PREPARATION REQUIRED** (auditoria concluída; execução não iniciada) |
| Objetivo | Uma aplicação ORGANON: um roteador, uma autenticação, um deploy |
| Framework principal | React Router 7 sobre Hono, em Cloudflare Workers (base do ABAP) |
| Entregável | Este relatório + [`migration-matrix.csv`](./migration-matrix.csv) (51 itens) |
| Data | 2026-12-21 |
| WIP | 1 |

Legenda: **Fato** = lido no código. **Hipótese** = precisa de confirmação. **Recomendação** = proposta para decisão.

## 1. Estado atual (fatos)

```
                    ┌──────────── 4 Workers independentes ────────────┐
 ABAP-MANEGEMENT ─► governance-system / abap-manegement  (RR7 + Hono + D1)
   └ clients/prj-01-cleansea ─► clema                     (HTML estático)
 POLIS ───────────► polis                                 (Astro 6 estático)
 ADMIN_POLIS ─────► polis-landing                         (Vite SPA + XState)
                    └──────────────────────────────────────────────────┘
 ORGANON ─► apps/web (Next 16, starter) · apps/mobile (Expo 58) · nenhum deploy
```

| Fonte | Stack (fato) | Rotas | Serviços | Dados | Autenticação |
|---|---|---|---|---|---|
| ABAP `apps/abap` | React Router 7.18, React 19.3, Hono 4, Tailwind 4, Drizzle, Vite 7 | 18 páginas | ~40 endpoints REST + `/mcp` + `/studio/raw` | D1, 16 tabelas, 8 migrações, 3 ambientes | Senha, Google OAuth, tokens Bearer, `authGate` que falha fechado |
| ABAP `clients/prj-01-cleansea` | HTML de referência servido por Worker | 4 (`/`, `/app`, `/apresentacao`, `/roteiro`) | nenhum | simulados | nenhuma (público, `noindex`) |
| POLIS | Astro 6 estático, React 19 em ilhas, Tailwind 4 | 7 páginas + robots + sitemap | nenhum | `copy.pt-BR.json` | nenhuma (site público) |
| ADMIN_POLIS | Vite 8, React 19.3, XState 5 | `/`, `/design-system`, `/dashboard` (alias `/app`) | nenhum (SPA) | YAML local | nenhuma |

## 2. Achados que mudam o plano

| # | Achado (fato) | Consequência |
|---|---|---|
| F1 | **Existem 3 design systems, e cada repositório declara o seu como o único.** ABAP: shadcn neutro + DM Sans (ADR-007). POLIS: pele Starlink + D-DIN (regra R1). ADMIN_POLIS: Muse + azul `#005AC0`. CleanSea: tokens tipo Apple. | "Sistema compartilhado" exige uma decisão (D1). Sem ela, a fusão visual quebra regras escritas nos três repositórios. |
| F2 | **O "POLIS dashboard" não fica no repositório POLIS.** O workspace (fases, XState, viz) está em `ADMIN_POLIS`, de outro dono (`l29963691-byte`). | `/polis/dashboard` precisa de uma terceira fonte e de autorização do dono (D2). |
| F3 | O ABAP já ocupa `/dashboard`, `/projects`, `/login` e `/settings` na raiz. | Os prefixos da proposta (`/abap`, `/projects/:id`) evitam colisão. Os projetos do ABAP **são** os clientes, então `/projects/:id` deve absorver as rotas por projeto (activities, docs, models, studio). |
| F4 | O POLIS proíbe frameworks fora do Astro (CLAUDE.md §3) e exige um registro em `docs/decisions/` para mudanças de regra. | Migrar o POLIS para RR7 precisa de um ADR no POLIS (D3). |
| F5 | Hoje ABAP e POLIS são **submódulos**. A proposta pede histórico preservado em `legacy/`. | Submódulo ≠ histórico incorporado. Escolha: `git subtree add` (histórico entra no ORGANON) ou manter os submódulos como `legacy/` (D4). |
| F6 | Só o ABAP tem autenticação, dados e regras de governança (MCP nunca marca DONE; exclusão de projeto só humana; Drive só com aprovação). | `packages/auth`, `packages/permissions` e `packages/database` devem nascer **do código do ABAP**, sem reescrita. |
| F7 | O `apps/web` atual do ORGANON é Next 16, e a proposta escolhe RR7. | O `apps/web` Next (conectado ao POLIS nesta sessão) vira descartável (item M-01). |

## 3. Arquitetura de destino (recomendação)

```
apps/web  (React Router 7 + Hono, 1 Worker)
├─ workers/app.ts ── authGate → /auth → /api/abap/* → /mcp → páginas
└─ app/routes
   ├─ _auth/login               ← A-R02
   ├─ admin/settings            ← A-R18 (tokens, configurações)
   ├─ projects/                 ← A-R04
   │  └─ $id/ activities · evidence · sheets · docs · models · studio · app (CleanSea)
   ├─ abap/   _index · dashboard · agent · agent.zip · canvas · showcase
   └─ polis/  _index · aprender · legislativo · por-que-polis · contato · privacidade · dashboard*
packages/
   auth · permissions · database (do ABAP)  ·  ui · design-system (D1)
   workflows (domínio ABAP + engine POLIS*)  ·  cleansea-tokens · types
apps/mobile (Expo; fora do roteador)
* depende da decisão D2
```

Regra de isolamento: toda rota em `projects/$id/*` resolve `project-context` no servidor. Nenhum loader lê dados de outro projeto.

## 4. Decisões pendentes (bloqueiam a etapa indicada)

| ID | Pergunta | Opções | Recomendação | Bloqueia |
|---|---|---|---|---|
| D1 | ✅ **Decidida em [ADR-0001](../decisions/ADR-0001-organon-design-system.md).** Qual é o design system do shell ORGANON? | a) ABAP para tudo · b) shell ABAP + POLIS com pele própria em `/polis` · c) DS novo | **b**: governança no DS do ABAP; o POLIS público mantém a identidade (a proposta pede para "preservar a identidade visual") | Etapa 4 |
| D2 | O workspace do ADMIN_POLIS entra no ORGANON? | sim (com autorização do dono) · não | sim, como `/polis/dashboard`, depois das páginas públicas | Etapa 6 (parte) |
| D3 | Aprovar o ADR no POLIS: "Astro → React Router 7"? | sim · não | sim; modo pré-render do RR7 para manter as páginas estáticas | Etapa 6 |
| D4 | Como preservar o histórico? | a) `git subtree add` em `legacy/` · b) submódulos movidos para `legacy/` | **a**: o histórico fica no ORGANON e some a dependência de submódulo | Etapa 2 |
| D5 | Domínio público e áreas indexadas | `/polis/*` público e indexado; o resto privado com `noindex` | como descrito | Etapa 8 |

## 5. Etapas e gates

| # | Etapa | Gate de saída (verificável) |
|---|---|---|
| 1 | Inventário | ✅ Esta matriz: 51 itens com origem, destino, dependência e critério |
| 2 | Incorporação Git | `git log legacy/abap-reference` mostra o histórico original; build do ORGANON verde |
| 3 | App principal RR7 | `apps/web` RR7 + Hono roda `wrangler dev`; `/health` responde 200 |
| 4 | Shell e navegação | Layout global, menu por área e `aria-current`; axe sem violações sérias |
| 5 | Integração ABAP | A-R01…A-R18 e A-S01…A-S06 passam nos testes atuais do ABAP (27 arquivos) sem mudar contrato |
| 6 | Integração POLIS | P-R01…P-R08 com paridade visual (PNG alvo) e axe; 79 testes do `@polis/ui` passam |
| 7 | Serviços | Uma sessão vale em `/abap`, `/projects` e `/polis/dashboard`; permissão negada no servidor e na UI |
| 8 | Validação e troca | Regressão completa; 4 Workers antigos desativados só depois de 7 dias sem erro no novo |

## 6. Critérios de conclusão

- [ ] Um único Worker e um único ponto de entrada.
- [ ] ABAP e POLIS no mesmo roteador, sem abrir outra aplicação.
- [ ] Sessão única. Permissões aplicadas no loader/API **e** na UI.
- [ ] Uma fonte por componente compartilhado (`packages/ui`).
- [ ] Cada funcionalidade da matriz está "preservada" ou tem alteração aprovada.
- [ ] Dados de clientes isolados por `projects/$id` (teste de acesso cruzado falha com 403).
- [ ] Build e deploy coordenados pelo Turborepo.

## 7. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Quebrar a autenticação do ABAP em produção | alto | Migrar `workers/app.ts` sem mudar a ordem dos middlewares; manter o Worker antigo até a etapa 8 |
| Perder dados do D1 | alto | Não migrar dados: o novo Worker usa as mesmas bases (binding `DB`) |
| Conflito de regras entre os CLAUDE.md | médio | Registrar D1–D4 como ADR em cada repositório afetado |
| Versões divergentes (Vite 7 × 8, Vitest 3 × 4, TS 5.9 × 7) | médio | Alinhar na etapa 3: Vite 7 e TS 5.9 (versões do ABAP) |

## 8. Próximo passo

Decidir D1 e D4. Depois, executar a etapa 2 (incorporação Git) numa branch própria.
