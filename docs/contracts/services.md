# Contrato — serviços

Dono: `organon-services-engineer`. Origem: `legacy/abap/apps/abap/src/{server,domain}`. **Contratos HTTP, nomes de tabelas e regras do ABAP não mudam.**

## Pacotes
| Pacote | Exporta |
|---|---|
| `@organon/database` | `schema` (Drizzle, 25 tabelas: 16 do ABAP + 9 do ADR-0011), `getDb(d1)`, `migrations/` (`0000…0007` do ABAP e `0008_runs`) |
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
| `@organon/database` | `.`, `./schema`, `./migrations/*` | `schema` (25 tabelas; as 16 do ABAP com nomes iguais), `getDb`, `Db`, `MIGRATIONS` (0000…0008 + `meta/`), `applyMigrations` |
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

Convidados vão para o Studio do projeto em `/projects/<projeto>/studio` (ver "Convidado no Studio" abaixo). Os testes estão em `auth/tests/{auth,password-auth}.test.ts`, `permissions/tests/permissions.test.ts` e `abap-core/tests/unit/studio.test.ts`. O endpoint REST `GET /api/v1/dashboard` não muda.

### Banco local (apps/web)
`pnpm --filter web db:reset:local` roda `db:migrate:local` (`wrangler d1 migrations apply organon --local`, migrações de `@organon/database`) e depois `db:seed`. O `db:seed` gera o SQL com `buildSeedSql` (`@organon/abap-core`, script `seed-sql`, em `.wrangler/seed.sql`) e o aplica com `wrangler d1 execute --local`. O seed é idempotente e não tem IDs nem segredos; não existe script remoto.

### Seed e2e local (isolamento)
Este seed atende `tests/e2e/specs/isolation.spec.ts`. Os dados são todos fictícios, e não há IDs reais nem segredos no Git.

- **Dados:** `pnpm --filter web db:seed:e2e` gera `.wrangler/seed-e2e.sql` com `buildE2eSeedSql` (`@organon/abap-core/server`) e aplica no D1 local.
  - Cria `prj-91-e2e-alfa` e `prj-92-e2e-beta`, com as 14 atividades e sem Drive nem planilha.
  - Cria o convidado `e2e-guest@example.test`, membro ativo do studio de `prj-91-e2e-alfa`.
  - É idempotente. Ordem para começar do zero: `db:reset:local` e depois `db:seed:e2e`.
- **Login do convidado:** é uma adição ao contrato, só para desenvolvimento, no módulo `@organon/auth`, arquivo `e2e-guest.ts`.
  - O formulário `POST /auth/password/login` aceita o campo opcional `email`. Com um e-mail diferente de `admin@abap.local`, a senha é comparada com `E2E_GUEST_PASSWORD`.
  - O acesso do convidado vem de `studio_members` (memberships não revogadas), como no `accessFor` do ABAP.
  - Só vale com `ENVIRONMENT=development`, login por senha configurado e `E2E_GUEST_PASSWORD` com 24 caracteres ou mais. Em produção, `parseConfig` descarta a variável e o login falha fechado.
  - Sem `email`, o login de admin funciona como antes.
  - Teste: `abap-core/tests/integration/e2e-guest.test.ts`.
- **`apps/web/.dev.vars` local:** o arquivo é ignorado pelo Git. Os valores abaixo são fictícios e só funcionam em development:
  ```
  ABAP_ACCESS_PASSWORD=e2e-local-admin-password-0000
  SESSION_SECRET=e2e-local-session-secret-not-a-real-secret-0000
  E2E_GUEST_PASSWORD=e2e-local-guest-password-0000
  ```
- **Variáveis do spec:**

| Variável | Valor |
|---|---|
| `E2E_USER_EMAIL` | `e2e-guest@example.test` |
| `E2E_USER_PASSWORD` | o `E2E_GUEST_PASSWORD` do `.dev.vars` (ex.: `e2e-local-guest-password-0000`) |
| `E2E_OWN_PROJECT` | `prj-91-e2e-alfa` |
| `E2E_OTHER_PROJECT` | `prj-92-e2e-beta` |

**Divergências com o spec atual:** o QA precisa decidir; não tirei o `fixme`.
- Pelo modelo do ABAP, que o coordenador decidiu manter, um convidado só enxerga o **studio**. `/projects/prj-91-e2e-alfa/studio` responde 200. As outras páginas de projeto, incluindo as do próprio projeto e o studio alheio, respondem 302 para `/projects/prj-91-e2e-alfa/studio`, e não 403.
- O isolamento comprovável é este: `/api/v1/studio/<own>` responde 200, e `/api/v1/studio/<other>`, `/api/v1/projects/<other>` e `/api/v1/activities?project=<other>` respondem 403. Sem sessão, a API responde 401.
- O spec chama `/api/projects/:id`, mas o contrato é `/api/v1/...`. Hoje esse caminho responde 403 para o convidado e 401 sem sessão.
- O formulário de `/login` (A-R02) não tem campo de e-mail. Quem decide se ele ganha um é o `abap-screens #1`.

### Convidado no Studio (ORGANON)
Decisão do coordenador: não há papel novo. No ORGANON o Studio fica em **`/projects/:projectId/studio`** (`routes.md`, tela do abap-screens #2), e `/studio/<id>` não existe.

- `studioPath(id)`, em `@organon/permissions`, devolve `/projects/<id>/studio`. O domínio do abap-core reexporta a função.
- `homeFor(guest)` devolve o studio do primeiro projeto do convidado, em ordem alfabética.
  - O ABAP mandava convidados de vários projetos para uma lista `/studio`, que não existe no ORGANON.
  - Com vários projetos, o convidado começa no primeiro e abre os outros pela URL.
  - Um convidado sem projeto vai para `/login`, mas esse caso não acontece: `resolveUser` só devolve um convidado se houver membership.
- `guestMayAccess` libera ao convidado:
  - `GET`/`HEAD` em `/projects/<próprio>/studio`, incluindo a requisição `.data` do single-fetch do React Router;
  - `GET`/`HEAD` em `/api/v1/studio/<próprio>/*`;
  - `/login`, `/logout`, `POST /auth/logout` e `GET /`.
- Todo o resto é negado: a lista `/projects`, as outras seções do próprio projeto, o studio de outros projetos, escritas e o caminho antigo `/studio/<id>`.
  - Páginas negadas respondem 302 para `homeFor`; a API negada responde 403 `forbidden_for_guest`.
- `/studio/raw/*` (arquivos de artefato assinados) continua montado no Worker e é público no gate, porque o iframe sandbox não envia cookie.
- Testes: `abap-core/tests/unit/studio.test.ts`, `permissions/tests/permissions.test.ts` e `abap-core/tests/integration/e2e-guest.test.ts`. Este último verifica, pelo gate real, o studio próprio 200 e os redirecionamentos 302.

### DONE/VERIFIED exigem evidência (ADR-0002)
Decisão do dono, registrada em `docs/decisions/ADR-0002-done-verified-requires-evidence.md`. Ela substitui o D-004 neste caso: o status sem evidência deixa de ser apenas sinalizado e passa a ser **recusado**.

- **Domínio:** `@organon/abap-core/governance` traz `EVIDENCE_REQUIRED_STATUSES`, `requiresEvidence(status)` e `assertStatusChangeAllowed(activity, next)`.
  - `assertStatusChangeAllowed` lança `EvidenceRequiredError` (`code: "evidence_required"`, `status: 400`, `activityId`, `next`).
  - `GovernanceService.changeStatus` chama essa verificação **antes** de gravar, então nada é escrito e não há evento de auditoria.
- **REST:** `PATCH /api/v1/activities/:id/status` responde `400 { ok: false, error: "evidence_required", message, activityId, status }`.
- **Planilha:** um `DONE` ou `VERIFIED` vindo da planilha para uma atividade sem evidência não é aplicado.
  - Conta como evidência a já guardada ou uma evidência válida importada na mesma sincronização.
  - O valor recusado aparece em `plan.issues` (`field: "Status"`). O snapshot não o marca como visto, então ele volta a ser reportado até ganhar evidência.
- **Dados antigos não mudam:** gravar de novo o mesmo status não é uma mudança e não grava nada. Uma atividade que já está `DONE` sem evidência continua `DONE`, com a sinalização "NO EVIDENCE". Mudar para outro status continua permitido.
- **MCP:** inalterado. `abap_change_status` recusa `DONE` e `VERIFIED` em qualquer caso (`OWNER_ONLY_STATUSES`).
- **Permissão:** `activity.complete` continua obrigatória nas telas.
- **Testes:**
  - `abap-core/tests/unit/rules.test.ts` ("DONE/VERIFIED require evidence").
  - `abap-core/tests/integration/api.test.ts`: o cenário do D-004 foi reescrito para a ADR-0002, e há um caso novo para os dados antigos.
  - `abap-core/tests/integration/sheets-auth.test.ts` ("ADR-0002: a DONE from the sheet…").

## Execuções, entregáveis e clientes (ADR-0011)
Todas em `/api/v1`. Cada rota confere papel e projeto no servidor. Sem o portão do Worker, elas negam.

| Rota | Ação | Observação |
|---|---|---|
| `POST /runs` | `run.write` | Exige `Idempotency-Key`. 201 criou, 200 já existia |
| `GET /runs/:runId`, `GET /projects/:id/runs` | `run.read` | O projeto vem da execução gravada |
| `GET /runs/:runId/events` | `run.read` | `Accept: text/event-stream` → SSE. Sem ele, JSON com `?after=` |
| `POST /runs/:runId/approvals/:approvalId` | `run.approve` | Só pessoa da equipe |
| `POST /runs/:runId/cancel`, `/resume` | `run.write` | `resume` responde 409 `busy` se já há executor |
| `GET /projects/:id/study` | `model.read` | Estudo STS5, atividades e laços (ADR-0012) |
| `POST /projects/:id/study/commands` | `model.write` | Um comando: `set`, `add` ou `remove`. 409 se outra pessoa mudou a mesma parte |
| `GET /projects/:id/diagnostics/:modelId` | `model.read` | AS-IS, TO-BE calculado e números (ADR-0013) |
| `POST /projects/:id/diagnostics/:modelId/commands` | `model.write` | Um comando: `bring`, `add`, `edit`, `remove` ou `move`. 409 se outra pessoa mudou o item |
| `GET /projects/:id/diagnostics/:modelId/bpmn?side=as-is\|to-be` | `model.read` | Arquivo BPMN 2.0. 409 se o fluxo está incompleto |
| `GET /projects/:id/diagnostics/:modelId/flowable` | `model.read` | Versões publicadas e casos (ADR-0014). Lê só o D1 |
| `POST /projects/:id/diagnostics/:modelId/flowable/versions` | `process.run` | Publica o TO-BE. O mesmo desenho devolve a mesma versão |
| `POST /projects/:id/diagnostics/:modelId/flowable/cases` | `process.run` | Inicia um caso `{title}`. Exige `Idempotency-Key` |
| `POST /projects/:id/diagnostics/:modelId/flowable/cases/:caseId/tasks/:taskId` | `process.run` | Conclui a etapa `{answer: "sim" \| "nao" \| null, note}`. 409 se outra pessoa já concluiu |
| `POST /projects/:id/diagnostics/:modelId/flowable/cases/:caseId/cancel`, `/retry` | `process.run` | Cancela, ou tenta de novo um caso recusado |
| `GET /projects/:id/deliverables`, `/:deliverableId?version=` | `deliverable.read` | |
| `POST /projects/:id/deliverables` | `deliverable.write` | Nasce rascunho. Exige `Idempotency-Key` e fonte |
| `GET`/`PUT /projects/:id/client` | `client.read` / `client.manage` | 409 `client_locked` depois do primeiro uso |
| `GET`/`POST /clients`, `GET /clients/:clientId/projects` | `client.read` / `client.manage` | |
| `GET`/`POST`/`DELETE /clients/:clientId/members` | `client.manage` | Tem e-mail: só para quem administra |
| `GET /agents`, `/skills`, `/workflows`, `/deliverable-types` | `run.read` / `deliverable.read` | Só o que executa de verdade |

- O portão continua barrando token pessoal nestas rotas (403 `forbidden_for_token`).
- Skill nova: `packages/abap-core/src/server/runs/registry.ts`. Mudou etapa ou contrato: suba a versão e mantenha a anterior enquanto houver execução dela.

## Deploy (Workers Builds)
| Item | Valor |
|---|---|
| Worker | `organon` (Workers Builds, branch `claude/affectionate-darwin-uhlhmc`) |
| Build | `pnpm run build` com a variável de build `CLOUDFLARE_ENV=production` (não secreta) |
| Deploy | `pnpm run deploy` → `pnpm --filter web run deploy` → `wrangler deploy` em `apps/web` |
| Config | `env.production` em `apps/web/wrangler.jsonc`: `ENVIRONMENT=production`, D1 `organon` sem `database_id` (provisionado e ligado pelo Wrangler; nenhum ID no Git) |
| Migrações | Aplicadas no D1 remoto em 2026-12-21 (0000…0007), registradas em `d1_migrations` no formato do Wrangler. **`0008_runs` ainda não foi aplicada** |

- O D1 de produção é **novo**. Nenhum dado do ABAP foi copiado. Em 2026-12-21 recebeu só o projeto de plataforma `default` e as 14 atividades-modelo (`pnpm --filter web db:seed-sql`, `INSERT OR IGNORE`), sem dado de cliente.
- Segredos do Worker (só nomes; valores fora do Git): `ABAP_ACCESS_USER`, `ABAP_ACCESS_PASSWORD`, `ALLOW_WEAK_PASSWORD` (temporário, risco aceito pelo dono), `SESSION_SECRET` (aleatório, 64 caracteres). Reaproveitar os D1 antigos continua sendo a decisão P-1, da pessoa dona.
- `ORGANON_FORM_ENDPOINT` (opcional, HTTPS): destino das solicitações de `/organon`, em JSON. Sem ela o formulário mostra erro de envio.
- Sem os segredos (`ABAP_ACCESS_PASSWORD`, `SESSION_SECRET` etc.), o gate fica em `misconfigured` e falha fechado. Quem cadastra os segredos no Worker é a pessoa dona, nunca o Git.
- Uma migração nova precisa ser aplicada no D1 remoto antes do deploy que depende dela.
