# ORGANON — monorepo da aplicação única

Respostas e documentos em pt-BR; código e commits em inglês (Conventional Commits).

## Autoridade
1. [`docs/decisions/ADR-0001-organon-design-system.md`](docs/decisions/ADR-0001-organon-design-system.md): design system.
2. [`docs/BUILD-PLAN.md`](docs/BUILD-PLAN.md): ondas, tarefas, agentes, gates.
3. [`docs/unification/`](docs/unification/): matriz de migração (rota → destino → critério).

Os `CLAUDE.md` de `legacy/**` são históricos. Em conflito, vale o ADR-0001.

## Mapa
| Caminho | O que é |
|---|---|
| `apps/web` | App única (React Router 7 + Hono, Cloudflare Workers). Hoje: starter Next, a substituir (onda 1) |
| `apps/mobile` | Expo 58 (apresentação mobile CLEMA) |
| `packages/design-system` | Tokens, fundamentos e temas. **Única fonte visual** (exceto `/apresentacao/*`) |
| `packages/cleansea-presentation` | Clone byte a byte do protótipo `clema`, com DS próprio, servido em `/apresentacao/*` ([ADR-0003](docs/decisions/ADR-0003-cleansea-presentation-own-design-system.md)). Não converter para o DS |
| `packages/ui` | Componentes e padrões. **Única fonte de componentes** |
| `packages/{auth,permissions,database,workflows,types}` | Serviços extraídos do ABAP e engine do POLIS Dashboard |
| `odoo-eop` | Plataforma EOP sobre Odoo Community 19.0: módulos `eop_*` por herança; core fora do Git ([ADR-0004](docs/decisions/ADR-0004-odoo-community-eop-platform.md)) |
| `legacy/admin-polis` | **SOT** (Landing + Dashboard), importado com histórico. Só leitura |
| `legacy/abap` | ABAP completo, com histórico. Serviços e regras = migrar; ui/DS = **fora** |

## Regras
- Nunca importe de `legacy/**`, `@polis/*` ou `@abap/*`. `pnpm guard` falha se isso acontecer.
- Nenhum hex, px ou ms fora de `packages/design-system` (exceção: `packages/cleansea-presentation`, ADR-0003).
- Não edite `legacy/**`. Leia, porte e reescreva no destino.
- Preserve as regras de governança do ABAP: o MCP nunca marca DONE/VERIFIED; exclusão de projeto só por pessoa; escrita no Drive só com aprovação; dados de clientes isolados por projeto.
- Não invente aprovações, resultados de teste ou URLs. Marque premissas.

## Comandos (raiz)
`pnpm build` · `pnpm test` · `pnpm check-types` · `pnpm guard` · `pnpm ds:audit`
