# Contrato — serviços

Dono: `organon-services-engineer`. Origem: `legacy/abap/apps/abap/src/{server,domain}`. **Contratos HTTP, nomes de tabelas e regras do ABAP não mudam.**

## Pacotes
| Pacote | Exporta |
|---|---|
| `@organon/database` | `schema` (Drizzle, 16 tabelas), `getDb(d1)`, `migrations/` (mesmos arquivos `0000…0007`) |
| `@organon/auth` | `authGate()`, `createAuthRoutes()`, `resolveUser`, `TokenService`, tipos `AppUser`, `AppConfig`, `AuthVariables`, `parseConfig` |
| `@organon/permissions` | `can(user, action, resource)`, `assertProjectAccess(user, projectId)` → lança `ForbiddenError` (403); matriz de papéis |
| `@organon/abap-core` | domínio (`governance`, `models`, `diagram`, `agents`, `projects`, `studio`) e `@organon/abap-core/server`: `actorFrom`, `projectsFrom`, `projectFrom(context, projectId)`, `serviceFrom`, `syncFrom`, `modelsFrom` (mesmos nomes do `app/lib/service.server.ts` do ABAP), `createApi()`, `createMcpRoute()`, `createStudioRawRoute()` |
| `@organon/types` | tipos compartilhados entre UI e serviços (DTOs de atividade, projeto, modelo) |

## Worker (`apps/web/workers/app.ts`)
Ordem obrigatória: `authGate` → `/assets/*` (KV opcional) → rotas de auth → `/api/v1/*` → `/studio/raw/*` → `/mcp` → `404 /api/*` → React Router.

## Regras não negociáveis
MCP nunca marca DONE/VERIFIED · sem tool de exclusão no MCP · exclusão de projeto só pela UI com confirmação digitada · escrita no Drive só com aprovação e auditada · tokens REST só leitura (allow-list) · nenhum ID ou segredo no Git · falha fechada em produção.

## Implementação (T1.7, T1.8, T2.4, T2.5)
Grafo sem ciclos: `types` ← `database` ← `permissions`(types) ← `auth` ← `abap-core` ← `apps/web/workers`.

| Pacote | Entrada | Observações |
|---|---|---|
| `@organon/types` | `.` | `AppUser`, `Access`, `TokenRole`/`TOKEN_ROLES`, `Clock`, vocabulário de governança (`STATUSES`… fonte única; o domínio reexporta), DTOs (`ProjectDTO`, `ActivityDTO`, `EvidenceDTO`, `ModelSummaryDTO`, `ApiErrorDTO`) |
| `@organon/database` | `.`, `./schema`, `./migrations/*` | `schema` (16 tabelas, nomes iguais), `getDb`, `Db`, `MIGRATIONS` (0000…0007 + `meta/`), `applyMigrations` |
| `@organon/permissions` | `.` | `can`, `assertCan`, `assertProjectAccess` → `ForbiddenError` (`status 403`, `code forbidden_project`/`forbidden_action`), `roleOf`, `ROLE_MATRIX`, `guestMayAccess`, `homeFor` |
| `@organon/auth` | `.` | `authGate`, `createAuthRoutes`, `resolveUser`, `TokenService`, `parseConfig`, `AppConfig`, `AuthVariables`, crypto, google, session, `googleAccess`, `storeSheetsCredential` |
| `@organon/abap-core` | `.` (domínio por namespace), `./server`, `./governance`, `./models`, `./diagram`, `./agents`, `./projects`, `./studio` | `./server`: fábricas + `ServiceContext`, `createApi` (basePath `/api/v1`), `createMcpRoute`, `createStudioRawRoute`, serviços |

### Papéis (sem papéis novos)
Derivados dos campos que o ABAP já usa em `AppUser` (`mode`, `role`, `access`):

| Papel | Origem ABAP | Pode | Projetos |
|---|---|---|---|
| `staff` | sessão (senha, demo pública, bypass dev) | tudo | todos |
| `token:write` | token pessoal role `write` (MCP) | leituras + as escritas do MCP; **não** exclui projeto, **não** marca DONE/VERIFIED, não gere tokens/settings/membros | todos |
| `token:read` | token pessoal role `read` | só leitura | todos |
| `machine` | `ABAP_API_TOKEN` | só leitura (allow-list GET) | todos |
| `guest` | convidado do studio | `studio.read` | só `access.projects` |
| `anonymous` | sem usuário / `access: none` | nada | nenhum |

Premissa: no ABAP, staff vê todos os projetos (não há escopo por projeto para staff nem para tokens). O isolamento por projeto aplica-se a convidados e anônimos; a matriz está pronta para escopos futuros sem mudar a API.

### Projeto corrente
- Loaders: `projectFrom(context, params.projectId)` valida o id, chama `assertProjectAccess` **antes** de ler (não vaza existência) e lança `Response` 403 (`forbidden_project`) ou 404 (`not_found`).
- API REST: contrato inalterado (`?project=` → cookie `gs_project` → `default`). Quando o gate define `user`, `projectOf` também chama `assertProjectAccess`; `ForbiddenError` → 403.

### Worker
Ordem implementada em `apps/web/workers/app.ts`: `authGate` → `GET /health` (público: incluído nos caminhos públicos do gate, 200 mesmo com auth mal configurada) → `/assets/*` KV → `/auth/*` → `/api/v1/*` → `/studio/raw/*` → `/mcp` → `404 /api/*` → React Router. `AppLoadContext = { cloudflare: { env, ctx }, user: AppUser | null, cfg: AppConfig }`.

### Regras e testes
| Regra | Teste |
|---|---|
| MCP nunca marca DONE/VERIFIED | `abap-core/tests/integration/mcp.test.ts` "never sets DONE or VERIFIED" |
| Sem tool de exclusão no MCP; token não exclui por REST | `mcp.test.ts` "there is no delete tool…" |
| Exclusão só com confirmação digitada; `default` protegido | `projects.test.ts` "requires the typed project id…", "protects the platform project…" |
| Escrita no Drive só com `confirm` e auditada | `drive.test.ts` "GIVEN no confirmation…", `mcp.test.ts` "Drive publishing requires confirm=true" |
| Tokens REST só leitura (allow-list) | `mcp.test.ts` "REST with a personal token…", `drive.test.ts` "may not write…" |
| Falha fechada em produção | `abap-core/tests/integration/sheets-auth.test.ts`, `auth/tests/password-auth.test.ts` |
| Acesso cruzado entre projetos → 403 | `abap-core/tests/integration/isolation.test.ts`, `permissions/tests/permissions.test.ts` |

### Home de staff (decisão do coordenador)
No ORGANON a home de staff é **`/projects`** (o `routes.md` não tem `/dashboard`). A constante é `STAFF_HOME` em `@organon/permissions`. Ela vale para:
- `homeFor({ kind: "staff" })`: o destino do gate quando ele redireciona;
- `safeReturnTo()`: o destino quando o `returnTo` está ausente ou é externo (login por senha).

Convidados continuam indo para `/studio/<projeto>`. Os testes estão em `auth/tests/{auth,password-auth}.test.ts`, `permissions/tests/permissions.test.ts` e `abap-core/tests/unit/studio.test.ts`. O endpoint REST `GET /api/v1/dashboard` não muda.

### Banco local (apps/web)
`pnpm --filter web db:reset:local` roda `db:migrate:local` (`wrangler d1 migrations apply organon --local`, migrações de `@organon/database`) e depois `db:seed`. O `db:seed` gera o SQL com `buildSeedSql` (`@organon/abap-core`, script `seed-sql`, em `.wrangler/seed.sql`) e o aplica com `wrangler d1 execute --local`. O seed é idempotente e não tem IDs nem segredos; não existe script remoto.
