# ÓRGANON

Plataforma única do ÓRGANON em um monorepo (pnpm + Turborepo). Subprodutos: POLIS, ABAP e EOP.

## Árvore

```text
.
├── apps/
│   ├── web/                    App única (React Router 7 + Hono, Cloudflare Workers)
│   ├── showroom/               Storybook do design system e Page Storyboard
│   └── mobile/                 Expo (apresentação mobile)
├── packages/
│   ├── design-system/          Tokens, temas e fundamentos (única fonte visual)
│   ├── ui/                     Componentes e padrões (única fonte de componentes)
│   ├── abap-core/              Domínio ABAP: governança, modelos e diagramas
│   ├── auth/                   Autenticação
│   ├── permissions/            Permissões
│   ├── database/               Acesso a dados
│   ├── workflows/              Engine de workflow do POLIS
│   ├── types/                  Tipos compartilhados
│   └── cleansea-presentation/  Protótipo com DS próprio, em /apresentacao/*
├── odoo-eop/                   Módulos eop_* sobre Odoo Community
├── docs/
│   ├── decisions/              ADRs
│   ├── design-system/          Guias, auditorias e showroom
│   ├── contracts/              Contratos
│   ├── unification/            Matriz de migração
│   └── BUILD-PLAN.md           Ondas, tarefas e gates
├── tests/
│   ├── e2e/                    Ponta a ponta do app
│   ├── showroom/               Stories: interação, axe, larguras e visual
│   ├── ds-audit/               Teste da auditoria de tokens
│   └── propagation/            Teste de propagação de tokens
├── scripts/                    guard, ds-audit e propagação
├── legacy/                     Fontes históricas, só leitura
│   ├── admin-polis/
│   └── abap/
└── .claude/                    Agentes, regras, skills e hook
```

## Começar

Requisitos: Node 24 e pnpm 11.

```bash
pnpm install
```

```bash
pnpm dev
```

```bash
pnpm showroom
```

## Verificar

| Comando | O que confere |
|---|---|
| `pnpm build` | Compila tudo |
| `pnpm check-types` | Tipos |
| `pnpm test` | Testes unitários |
| `pnpm e2e` | App no navegador |
| `pnpm guard` | Nenhuma importação de `legacy/**` |
| `pnpm ds:gate` | Nenhum valor visual fora de token |
| `pnpm showroom:check` | Componente com story, rota com template |
| `pnpm showroom:test` | Stories (antes: `pnpm --filter @organon/showroom build`) |

## Criar interface

Rota nova segue esta ordem: catálogo → template → mapa de composição → código → validação.

| Onde | O que há |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Regras obrigatórias |
| [Inventário](docs/design-system/showroom/INVENTORY.md) | Componentes existentes |
| [Matriz de rotas](docs/design-system/showroom/ROUTE-MATRIX.md) | Rota → template → componente |
| [Índice visual](docs/design-system/showroom/VISUAL-INDEX.md) | Imagem de cada tela |
| [Auditoria](docs/design-system/showroom/AUDIT.md) | Achados e propostas |
