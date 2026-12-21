# Contrato — rotas e app (`apps/web`)

Dono do shell: `organon-shell-engineer`. Stack: React Router 7 (framework mode, SSR) + Hono + `@cloudflare/vite-plugin`, 1 Worker.

## Arquivos e donos
| Caminho | Dono |
|---|---|
| `apps/web/app/routes.ts` (raiz; compõe as áreas) | shell |
| `apps/web/app/root.tsx`, `app/layouts/**`, `app/app.css`, `vite.config.ts`, `react-router.config.ts`, `wrangler.jsonc` | shell |
| `apps/web/app/routes/<area>/routes.ts` + módulos da área | agente da área |
| `apps/web/workers/**` | services |

Cada área exporta `export default [...] satisfies RouteConfigEntry[]` com caminhos **relativos a `app/`**. O shell monta: `...prefix('polis', polis)`, etc.

| Área | Prefixo | Dono | Rotas (matriz) |
|---|---|---|---|
| `_auth` | `/login`, `/logout` | abap-screens #1 | A-R02 |
| `admin` | `/admin` | abap-screens #1 | A-R18 (`/admin/settings`) |
| `projects` | `/projects`, `/projects/:projectId/*` | abap-screens #2 | A-R04…A-R11, A-R15 |
| `abap` | `/abap` | abap-screens #3 | A-R01, A-R03, A-R12…A-R14, A-R16, A-R17 |
| `polis` | `/polis`, `/polis/dashboard` (alias `/polis/app`), `/polis/design-system` | polis-integrator | SOT |
| `apresentacao` | `/apresentacao`, `/apresentacao/roteiro`, `/apresentacao/app` | mobile-presenter | CLEMA |
| raiz | `/` (redireciona: logado → `/projects`; senão → `/polis`), `/health` | shell | — |

## Contexto dos loaders (igual ao ABAP)
`context.cloudflare.env` (bindings: `DB`, segredos) · `context.user: AppUser | null` · `context.cfg: AppConfig`. Tipos em `@organon/auth` (`AppUser`, `AppConfig`).

## Projeto corrente
Rotas de projeto usam o parâmetro `:projectId` (não cookie). Loaders chamam `projectFrom(context, params.projectId)` de `@organon/abap-core/server`, que valida acesso (403).

## Estilo
`app/app.css`: `@import 'tailwindcss'; @import '@organon/design-system/tokens.css'; @import '@organon/design-system/theme.css'; @source '../../../packages/ui/src';`

## Versões
React 19.3 · TypeScript e Vite: as do SOT (TS 6, Vite 8) se o React Router 7 e o plugin Cloudflare suportarem; senão as do ABAP (TS 5.9, Vite 7). O shell registra a escolha aqui.
