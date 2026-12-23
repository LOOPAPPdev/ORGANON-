<div align="center">

# ÓRGANON

**Plataforma única para projetos com agentes de IA, evidência e decisão humana.**

![React](https://img.shields.io/badge/React-19-20232a?logo=react)
![React Router](https://img.shields.io/badge/React_Router-7-ca4245?logo=reactrouter&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-4-e36002?logo=hono&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?logo=cloudflare&logoColor=white)
![Node](https://img.shields.io/badge/Node-%E2%89%A524-339933?logo=nodedotjs&logoColor=white)

[Aplicação](https://organon.adm-loop-app.workers.dev) · [Design system](https://organon-showroom.adm-loop-app.workers.dev) · [Documentação](docs/)

</div>

![POLIS Dashboard](docs/design-system/showroom/visual/07-page-storyboard-workspace-de-agentes--polis-dashboard-1440.jpg)

## Sumário

- [Sobre](#sobre)
- [Arquitetura](#arquitetura)
- [Tecnologias](#tecnologias)
- [Estrutura](#estrutura)
- [Começar](#começar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Rotas](#rotas)
- [API](#api)
- [Banco de dados](#banco-de-dados)
- [Segurança](#segurança)
- [Testes](#testes)
- [Deploy](#deploy)
- [Design system](#design-system)
- [Contribuir](#contribuir)
- [Licença](#licença)

## Sobre

O agente prepara o trabalho. Uma pessoa confere a evidência e decide.

| Área | O que faz |
|---|---|
| **POLIS** | Analisa uma pauta pública em fases, com agentes e entregáveis |
| **Projetos** | Reúne atividades, evidências, planilha, documentos e modelos de cada cliente |
| **ABAP** | Mostra governança, diagramas e agente por cliente |
| **EOP** | Módulos próprios sobre o Odoo Community, executados à parte |

## Arquitetura

```mermaid
flowchart LR
  B[Navegador] --> G
  M[Cliente MCP] --> G
  subgraph W[Cloudflare Worker]
    G[authGate] --> A["/auth"]
    G --> R["API /api/v1"]
    G --> P["/mcp"]
    G --> S[React Router SSR]
  end
  R --> C[abap-core]
  P --> C
  S --> C
  C --> D[(Cloudflare D1)]
  C --> K[Google Sheets e Drive]
```

Um só Worker entrega páginas, API e MCP. Toda requisição passa primeiro pelo `authGate`.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Interface | React 19, React Router 7 (SSR), Tailwind CSS 4, Motion |
| Estado de workflow | XState 5 |
| Servidor | Hono 4 em Cloudflare Workers |
| Banco | Cloudflare D1 (SQLite) com Drizzle ORM |
| Validação | Zod 4 |
| Mobile | Expo 58, React Native |
| Design system | Tokens DTCG, Storybook 11 |
| Testes | Vitest, Playwright, axe |
| Monorepo | pnpm 11, Turborepo |

## Estrutura

```text
.
├── apps/
│   ├── web/                    App full stack (páginas, API e MCP)
│   ├── showroom/               Storybook e Page Storyboard
│   └── mobile/                 App Expo
├── packages/
│   ├── design-system/          Tokens, temas e fundamentos
│   ├── ui/                     Componentes
│   ├── abap-core/              Domínio, API e MCP
│   ├── auth/                   Sessão, senha, OAuth e tokens
│   ├── permissions/            Papéis e ações
│   ├── database/               Schema Drizzle e migrações
│   ├── workflows/              Engine de workflow do POLIS
│   ├── types/                  Tipos compartilhados
│   └── cleansea-presentation/  Protótipo servido em /apresentacao
├── odoo-eop/                   Módulos eop_* para Odoo
├── docs/                       ADRs, contratos e design system
├── tests/                      e2e, showroom e infraestrutura
├── scripts/                    Verificações do repositório
└── legacy/                     Fontes históricas, só leitura
```

## Começar

**Requisitos:** Node 24 ou superior e pnpm 11.

1. Clone o repositório.

```bash
git clone https://github.com/LOOPAPPdev/ORGANON-.git && cd ORGANON-
```

2. Instale as dependências.

```bash
pnpm install
```

3. Crie o banco local e os dados iniciais.

```bash
pnpm --filter web db:migrate:local && pnpm --filter web db:seed
```

4. Inicie o app.

```bash
pnpm --filter web dev
```

Abra <http://localhost:5173>. Sem variáveis definidas, o ambiente local entra sem senha.

| Outro app | Comando |
|---|---|
| Storybook | `pnpm showroom` |
| Mobile | `pnpm --filter mobile dev` |
| Odoo EOP | Veja [`odoo-eop/README.md`](odoo-eop/README.md) |

## Variáveis de ambiente

No computador, use `apps/web/.dev.vars`. Em produção, use os segredos do Worker. Nunca envie valores ao Git.

| Variável | Obrigatória | Uso |
|---|---|---|
| `ENVIRONMENT` | Já definida | `development` ou `production` |
| `ABAP_ACCESS_PASSWORD` | Em produção | Senha de acesso, com 24 caracteres ou mais |
| `SESSION_SECRET` | Em produção | Assina a sessão, com 32 caracteres ou mais |
| `ABAP_ACCESS_USER` | Não | Usuário pedido junto com a senha |
| `ABAP_API_TOKEN` | Não | Automação só de leitura, com 32 caracteres ou mais |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Para Google | OAuth de Sheets e Drive |
| `TOKEN_ENCRYPTION_KEY` | Para Google | Chave de 32 bytes em base64 |
| `SPREADSHEET_ID`, `SHEET_RANGE` | Não | Planilha e intervalo padrão |

## Rotas

| Caminho | Página | Login |
|---|---|---|
| `/polis` | Landing do POLIS | Não |
| `/apresentacao` | Protótipo CleanSea | Não |
| `/organon` | Landing do ÓRGANON | Não |
| `/polis/dashboard` | Workspace de agentes | Sim |
| `/hub` | Início | Sim |
| `/projects` | Projetos | Sim |
| `/projects/:projectId/*` | Atividades, evidências, planilha, documentos, modelos e studio | Sim |
| `/abap/*` | Dashboard, canvas, agente e studios | Sim |
| `/admin/settings` | Configurações e tokens de API | Sim |

Lista completa: [matriz de rotas](docs/design-system/showroom/ROUTE-MATRIX.md).

## API

Base: `/api/v1`. Escolha o projeto com `?project=<id>`.

| Método | Caminho | Ação |
|---|---|---|
| `GET` | `/health` | Estado da API e do banco |
| `GET` | `/me` | Usuário atual |
| `GET` `POST` | `/projects` | Lista ou cria projetos |
| `GET` `DELETE` | `/projects/:id` | Lê ou exclui um projeto |
| `GET` | `/activities` | Lista atividades |
| `PATCH` | `/activities/:id/status` | Muda o status |
| `POST` | `/activities/:id/evidence` | Registra evidência |
| `GET` | `/dashboard` | Indicadores |
| `GET` `POST` | `/projects/:id/models` | Lista ou cria modelos |
| `GET` | `/projects/:id/drive/files` | Arquivos do Drive |
| `POST` | `/sheets/sync` | Sincroniza a planilha |
| `GET` | `/studio/:projectId` | Studio do cliente |

```bash
curl http://localhost:5173/api/v1/health
```

**MCP:** o endpoint `/mcp` atende agentes com um token pessoal, criado em `/admin/settings`.

Contrato completo: [serviços](docs/contracts/services.md).

## Banco de dados

O schema fica em [`packages/database/src/schema.ts`](packages/database/src/schema.ts) e as migrações em [`packages/database/migrations`](packages/database/migrations).

| Grupo | Tabelas |
|---|---|
| Projetos | `projects`, `project_events`, `deleted_projects` |
| Governança | `activities`, `evidence`, `activity_events` |
| Modelos e agentes | `project_models`, `client_plugins` |
| Studio | `studio_members`, `studio_artifacts`, `studio_files` |
| Integrações | `google_credentials`, `sheet_snapshots`, `sync_runs` |
| Sistema | `app_settings`, `api_tokens` |

Para recriar o banco local, que apaga os dados locais:

```bash
pnpm --filter web db:reset:local
```

## Segurança

- Em produção, o acesso falha fechado: sem os segredos, ninguém entra.
- Os dados de cada cliente ficam isolados por projeto.
- `DONE` e `VERIFIED` exigem evidência. O MCP nunca define esses estados.
- Só uma pessoa exclui um projeto, com confirmação no app.
- A escrita no Drive exige confirmação e fica auditada.

| Papel | Alcance |
|---|---|
| `staff` | Todas as ações |
| `token:write` | Leitura e escrita, sem excluir nem concluir |
| `token:read`, `machine` | Só leitura |
| `guest` | Só o studio dos próprios projetos |

## Testes

| Comando | O que confere |
|---|---|
| `pnpm test` | Testes unitários e de integração |
| `pnpm check-types` | Tipos |
| `pnpm e2e` | App no navegador, com axe |
| `pnpm guard` | Nenhuma importação de `legacy/**` |
| `pnpm ds:gate` | Nenhum valor visual fora de token |
| `pnpm showroom:check` | Componente com story, rota com template |
| `pnpm showroom:test` | Stories, depois de `pnpm --filter @organon/showroom build` |

O CI executa essas verificações em cada pull request.

## Deploy

```mermaid
flowchart LR
  PR[Pull request] --> CI[CI] --> MG[Merge] --> CF[Cloudflare Workers Builds]
  CF --> O[organon]
  CF --> S[organon-showroom]
```

O merge no branch padrão publica os dois Workers. Em produção, cadastre os segredos no Worker antes do primeiro acesso.

## Design system

| Recurso | Link |
|---|---|
| Showroom | [organon-showroom.adm-loop-app.workers.dev](https://organon-showroom.adm-loop-app.workers.dev) |
| Componentes | [INVENTORY.md](docs/design-system/showroom/INVENTORY.md) |
| Telas | [VISUAL-INDEX.md](docs/design-system/showroom/VISUAL-INDEX.md) |
| Decisões | [ADRs](docs/decisions/) |

## Contribuir

1. Leia o [CLAUDE.md](CLAUDE.md).
2. Crie um branch.
3. Consulte o inventário antes de criar um componente.
4. Escreva o commit em inglês, no padrão [Conventional Commits](https://www.conventionalcommits.org/).
5. Rode os testes.
6. Abra um pull request.

## Licença

Este repositório ainda não define uma licença. O core do Odoo e os módulos `eop_*` usam LGPL-3.
