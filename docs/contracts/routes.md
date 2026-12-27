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
| `projects` | `/projects`, `/projects/:projectId/*` | abap-screens #2 | A-R04…A-R11, A-R15 e `runs`, `runs/:runId` (ADR-0011), `diagnostico`, `diagnostico/:modelId/:parte?` (ADR-0013; partes `as-is`, `to-be`, `resultado`, `execucao` (ADR-0014)) |
| `abap` | `/abap` | abap-screens #3 | A-R01, A-R03, A-R12…A-R14, A-R16, A-R17 |
| `polis` | `/polis`, `/polis/dashboard` (alias `/polis/app`), `/polis/design-system` | polis-integrator | SOT |
| `organon` | `/organon` (protegido até resolver as pendências do [ADR-0006](../decisions/ADR-0006-organon-landing.md); fora do `app-layout`, com header e footer próprios, sobre as peças e os tokens de `/polis`) | shell | briefing 2026-12-22 |
| `apresentacao` | `/apresentacao/`, `/apresentacao/guiada`, `/apresentacao/roteiro`, `/apresentacao/app` (assets estáticos, clone do clema, ADR-0003) | `packages/cleansea-presentation` | CLEMA |
| `hub` | `/hub` (protegido; convidado → próprio studio) | shell | decisão do dono 2026-12-21 |
| `sts5` | `/sts5`, `/sts5/:domain` (protegido; ação `model.read`; seis domínios, outro valor responde 404). O projeto vem em `?projeto=`. `/polis/dashboard` continua como demonstração | shell | ORGANON-STS5-UNIFIED-APP-001, F3.1 (ADR-0012) |
| raiz | `/` (redireciona: logado → `/hub`; senão → `/polis`), `/health` | shell | — |

## Contexto dos loaders (igual ao ABAP)
`context.cloudflare.env` (bindings: `DB`, segredos) · `context.user: AppUser | null` · `context.cfg: AppConfig`. Tipos em `@organon/auth` (`AppUser`, `AppConfig`).

## Projeto corrente
Rotas de projeto usam o parâmetro `:projectId` (não cookie). Loaders chamam `projectFrom(context, params.projectId)` de `@organon/abap-core/server`, que valida acesso (403).

No STS5, o projeto vem em `?projeto=`, e `studyProject` confere o acesso da mesma forma.

O topo mostra o projeto só quando o loader já o autorizou (`useCurrentProject` em `app-layout.tsx`).

## Estilo
`app/app.css`: `@import 'tailwindcss'; @import '@organon/design-system/tokens.css'; @import '@organon/design-system/theme.css'; @source '../../../packages/ui/src';`

## Versões (escolhidas pelo shell em 2026-12-21)
| Pacote | Versão | Motivo |
|---|---|---|
| React / React DOM | ^19.3.1 | contrato |
| React Router + `@react-router/dev` | ^7.18.8 | último 7.x; peer aceita Vite 8 e TS 6 |
| TypeScript | ^6.0.3 | **SOT** (RR 7.18.8 aceita `^5.1 \|\| ^6`; TS 7 não) |
| Vite | ~8.4.4 | **SOT** (8.4.5 está dentro do `minimumReleaseAge` do pnpm) |
| `@cloudflare/vite-plugin` | ~1.72.3 | a 2.x deixou de ler `wrangler.jsonc` (exige `cloudflare.config.ts`); fica na 1.x, linha do ABAP |
| Wrangler | ~4.176.0 | peer do plugin (`^4.175`) |
| Hono | ^4.13.27 | linha 4.x do ABAP (5.x é major nova; o services-engineer decide se migra) |
| Tailwind / `@tailwindcss/vite` | ^4.3.5 | SOT |
| Vitest | ^5.1.2 | igual a `@organon/ui` |

## Worker provisório
`apps/web/workers/app.ts` hoje é o mínimo do shell (Hono: `GET /health` → `{"ok":true}`, `404 /api/*`, React Router com `user: null`).
O services-engineer **substitui** o arquivo pela ordem do contrato de serviços e **mantém `GET /health`**. A declaração de `AppLoadContext` passa a usar `AppUser`/`AppConfig` de `@organon/auth`; o shell só lê `context.user` como verdadeiro/falso (redirect de `/`).

## Layout global
- `app/layouts/app-layout.tsx` envolve todas as áreas (`layout()` no `routes.ts` raiz). Header com marca, navegação por área (`NavLink` → `aria-current="page"`), "Entrar" e link "Pular para o conteúdo" (`#conteudo`, o `<main>`).
- Áreas em `app/layouts/areas.ts` (`AREAS`): registro tipado único. Navegação, busca ⌘K e `/hub` derivam dele. Área planejada não tem endereço nem link.
- Filtro por papel: `areasFor(role)` e `hubGroupsFor(role)`. Ele só esconde; quem nega é o loader (`requireCan`). Sem sessão, a navegação mostra tudo e o link protegido leva ao login.
- Uma rota pede tela cheia, sem o header, com `export const handle = { chrome: 'none' } satisfies ShellHandle` (`import type { ShellHandle } from '../../layouts/nav'`; não há alias `~`).
- Renderizado com `AppShell` de `@organon/ui` (`header` = marca + Entrar, `nav` = áreas, `navLabel="Principal"`, `mainId="conteudo"`). Com `chrome: 'none'` o `AppShell` recebe só o conteúdo (mantém skip link e `<main id="conteudo">`).
- `ToastProvider` montado em `root.tsx`: `useToast()` funciona em qualquer rota.

## Comandos (`pnpm --filter web …`)
`dev` (react-router dev + workerd) · `build` · `preview` · `check-types` (wrangler types + typegen + `tsc -b`) · `test` (vitest: mapa de rotas + layout)

## Acesso público (decisão do dono, 2026-12-21)
Com o login configurado, só estas páginas abrem sem sessão (`PUBLIC` em `packages/auth/src/middleware.ts`):

| Rota | Motivo |
|---|---|
| `/` | Só redireciona para `/polis` |
| `/polis` | Landing POLIS |
| `/apresentacao/`, `/apresentacao/guiada`, `/apresentacao/roteiro`, `/apresentacao/app` | Clone do clema (dados simulados, `noindex`, ADR-0003) |
| `/login`, `/health`, `/auth/*`, `/assets/*` | Como no ABAP |

`/polis/dashboard`, `/polis/app`, `/polis/design-system` e todas as outras áreas continuam protegidos. Evidência: `packages/auth/tests/auth.test.ts` (rotas públicas e protegidas) e o e2e "abre sem login".

## Hub central e login único (decisão do dono, 2026-12-21)
- `/hub` lista todas as rotas, agrupadas por área, com o rótulo "Pública" ou "Login". Fonte única: `apps/web/app/routes/hub/catalog.ts`.
- `apps/web/app/routes/hub/__tests__/hub.test.tsx` falha se um link não existir em `app/routes.ts`, se uma rota estática faltar no hub ou se o rótulo divergir da lista `PUBLIC`.
- Depois do login, o destino padrão é `/hub` (`STAFF_HOME`). `/` logado também vai para `/hub`.
- Login único por enquanto: segredos `ABAP_ACCESS_USER` (usuário) e `ABAP_ACCESS_PASSWORD` no Worker. Valores nunca entram no Git.
- **Risco aceito pelo dono (temporário):** `ALLOW_WEAK_PASSWORD=true` aceita senha com menos de 24 caracteres. Numa URL pública isso permite adivinhar a senha. Remover a flag e trocar a senha antes de entrar dado real de cliente.
