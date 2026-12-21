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
