# ORGANON — monorepo da aplicação única

Respostas e documentos em pt-BR; código e commits em inglês (Conventional Commits).

## Autoridade
1. [`docs/decisions/ADR-0001-organon-design-system.md`](docs/decisions/ADR-0001-organon-design-system.md): design system.
2. [`docs/BUILD-PLAN.md`](docs/BUILD-PLAN.md): ondas, tarefas, agentes, gates.
3. [`docs/unification/`](docs/unification/): matriz de migração (rota → destino → critério).
4. [`docs/design-system/showroom/`](docs/design-system/showroom/): inventário de componentes e matriz rota → template → padrão → componente → story.

Os `CLAUDE.md` de `legacy/**` são históricos. Em conflito, vale o ADR-0001.

## Orquestrador
O pipeline STS5 é governado por [`organon-orchestrator-senior`](.claude/agents/organon-orchestrator-senior.md). Em trabalho do STS5, a conversa principal lê esse arquivo primeiro e segue as fases e os gates dele. Estado atual: [`STS5-PARITY-REPORT.md`](docs/unification/STS5-PARITY-REPORT.md).

## Mapa
| Caminho | O que é |
|---|---|
| `apps/web` | App única (React Router 7 + Hono, Cloudflare Workers) |
| `apps/showroom` | Storybook do design system: catálogo executável e Page Storyboard ([ADR-0007](docs/decisions/ADR-0007-design-system-showroom.md)) |
| `apps/mobile` | Expo 58 (apresentação mobile CLEMA) |
| `packages/design-system` | Tokens, fundamentos e temas. **Única fonte visual** (exceto `/apresentacao/*`) |
| `packages/cleansea-presentation` | Clone byte a byte do protótipo `clema`, com DS próprio, servido em `/apresentacao/*` ([ADR-0003](docs/decisions/ADR-0003-cleansea-presentation-own-design-system.md)). Não converter para o DS |
| `packages/ui` | Componentes e padrões. **Única fonte de componentes** |
| `packages/{auth,permissions,database,workflows,types}` | Serviços extraídos do ABAP e engine do POLIS Dashboard |
| `odoo-eop` | Plataforma EOP sobre Odoo Community 19.0: módulos `eop_*` por herança; core fora do Git ([ADR-0004](docs/decisions/ADR-0004-odoo-community-eop-platform.md)) |
| `legacy/admin-polis` | **SOT** (Landing + Dashboard), importado com histórico. Só leitura |
| `legacy/abap` | ABAP completo, com histórico. Serviços e regras = migrar; ui/DS = **fora** |

## Interface: reuso obrigatório
Antes de criar ou mudar rota, página ou componente:
1. Consulte `docs/design-system/showroom/INVENTORY.md` e `ROUTE-MATRIX.md`.
2. Escolha o template e os padrões existentes (`apps/showroom/src/registry/templates.ts`).
3. Apresente o mapa de composição: rota → template → padrões → componentes e variantes → estados.
4. Justifique todo componente novo. Sem lacuna provada, componha com o que existe.
5. Só então escreva código. Depois registre a rota e a story, e rode `pnpm showroom:check`.

É proibido: duplicar componente, criar CSS isolado, usar valor visual arbitrário e recriar elemento de `@organon/ui`.
Skills: `new-route`, `compose-page`, `validate-ui`, `ds-audit`. Detalhes por pasta em `.claude/rules/`.

## Regras
- Nunca importe de `legacy/**`, `@polis/*` ou `@abap/*`. `pnpm guard` falha se isso acontecer.
- Nenhum hex, px ou ms fora de `packages/design-system` (exceção: `packages/cleansea-presentation`, ADR-0003).
- Não edite `legacy/**`. Leia, porte e reescreva no destino.
- Preserve as regras de governança do ABAP: o MCP nunca marca DONE/VERIFIED; exclusão de projeto só por pessoa; escrita no Drive só com aprovação; dados de clientes isolados por projeto.
- Não invente aprovações, resultados de teste ou URLs. Marque premissas.

## Comandos (raiz)
`pnpm build` · `pnpm test` · `pnpm check-types` · `pnpm guard` · `pnpm ds:gate` · `pnpm ds:audit`
Showroom: `pnpm showroom` · `pnpm showroom:catalog` · `pnpm showroom:check` · `pnpm showroom:test` · `pnpm showroom:visual` · `pnpm showroom:index`
