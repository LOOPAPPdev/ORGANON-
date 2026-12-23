# Auditoria do design system · 2026-12-23

Método: leitura do código, da documentação e das configurações, mais medições dos scripts do repositório e do showroom. As contagens vêm de `INVENTORY.md`, `ROUTE-MATRIX.md` e `packages/design-system/TOKENS.md`.

## Resumo

| Tema | Situação | Evidência |
|---|---|---|
| Tokens | Maduro | 213 tokens DTCG, com nível, origem e decisão |
| Componentes | Maduro | 78 componentes em `@organon/ui` |
| Valores visuais fora de token | Nenhum | `pnpm ds:gate` sem violação e sem exceção |
| Catálogo executável | Não existia | Criado neste trabalho |
| Ligação rota → componente | Não existia | Criada e conferida por script |
| Governança do Claude Code | Parcial | Havia `CLAUDE.md` e 8 agentes; faltavam regras, skills e hook |
| Acessibilidade | Boa; 4 defeitos achados e corrigidos | Lista abaixo |

## O que já existia e foi preservado

- `packages/design-system`: tokens, temas claro, escuro e móvel, fundamentos.
- `packages/ui`: componentes, gráficos, workspace, ícones e 16 documentos.
- Contratos, ADRs, `ui-spec.md`, `app-shell.md` e testes com axe.

Nenhum token ou tema mudou. Quatro correções de acessibilidade mudaram componentes (abaixo).

## Incompleto

| Achado | Evidência | Situação |
|---|---|---|
| Maioria dos primitivos sem documento | `packages/ui/docs` cobre 16 temas | Coberto pelas fichas do showroom |
| Tipografia descrita com regra antiga | `packages/design-system/foundations/typography.md` | Corrigido |
| AppShell descrito com medidas antigas | `packages/ui/docs/AppShell.md` | Corrigido |
| `CLAUDE.md` dizia que `apps/web` era um starter | `CLAUDE.md` | Corrigido |
| `README.md` da raiz é o do Turborepo | `README.md` | Proposta P6 |
| Página antiga mostra níveis de token errados | `DesignSystemPage.tsx:30` marca `--color-bg` como observado; a fonte diz aprovado | Proposta P5 |
| 5 componentes sem uso em rota | `Marquee`, `MasterDetail`, `Measure`, `MobileShell`, `MobileNavItem` | Manter; reavaliar na próxima auditoria |

## Duplicado

| O quê | Onde | Já existe em `@organon/ui` |
|---|---|---|
| Aviso em linha | `Notice` em `admin/settings.tsx:101` e em `projects/components/feedback.tsx:6`; `ErrorNotice` em `_auth/login.tsx:64` | `Banner` |
| Painel com título | `Panel` em `admin/settings.tsx:90` | `Card` + `Heading` |
| Card de destino | `LinkCard` em `abap/lib/screen.tsx:79` e `HubCard` em `hub/index.tsx` | Falta uma peça comum |
| Erro de rota | `RouteError` em `abap/lib/screen.tsx:37` e `ProjectRouteError` em `projects/components/feedback.tsx:61` | `ErrorState` |
| Barra de progresso | `Progress` em `abap/dashboard.tsx:52` | Só dentro do `WorkspaceHeader` |
| Páginas de catálogo | `/design-system` e `/abap/showcase` | Showroom |

## Defeitos de acessibilidade encontrados pelo showroom

Todos existiam antes. **Corrigidos em 2026-12-23**, com aprovação do dono. A lista `KNOWN` do teste está vazia.

| Id | Onde | Causa | Correção aplicada |
|---|---|---|---|
| A11Y-1 | `EvidenceTag` "Extraído", `ListViz` e `MatrixViz`, no escuro | `text-on-action` escurece no tema escuro, mas `bg-viz-1` não muda. Contraste de 3,05:1 | Texto fixo (`brand-canvas` e `brand-black`) sobre toda a rampa `viz`: mínimo de 5,63:1 |
| A11Y-2 | `/projects/:projectId/sheets` e `/models/:modelId` | `SegmentedControl` anuncia um painel que não existe | Modelo: `TabPanel` ligado. Planilha: `kind="choice"` (grupo de rádio) |
| A11Y-3 | Diagrama de `/models/:modelId` | O nome acessível não contém o texto visível | O nome contém tipo, código, título e subtítulo. Limite: um título cortado por "…" aparece inteiro no nome |
| A11Y-4 | `Table` estreita, sem controle dentro | A região rola, mas não recebe foco | Foco e nome no contêiner só quando houver rolagem |

## Propostas para o dono

| Id | Proposta | Justificativa | Risco |
|---|---|---|---|
| P2 | Trocar os avisos locais por `Banner` | Três versões do mesmo elemento | Baixo; muda o visual de três telas |
| P3 | Criar `LinkCard` e `Progress` em `@organon/ui` | Usados em mais de uma área | Baixo |
| P4 | Promover os templates estáveis para `@organon/ui` | Rotas novas importam em vez de copiar | Médio; vira API |
| P5 | Aposentar `/design-system` e `/abap/showcase`, ou apontar para o showroom | Três catálogos divergem | Médio; depende de hospedar o showroom |
| P6 | Reescrever o `README.md` | Descreve outro projeto | Nenhum |

## Como as referências foram incorporadas

| Referência descrita no pedido | Onde entrou |
|---|---|
| Painel de propriedades | 04 Components: controles, variantes e estados |
| Homepage mobile-first | 08 Responsive Design e as três larguras de cada página |
| Design system em sete camadas | 02, 03, 04 e 10 |
| Home e Landing | Dois templates separados em 06 e 07 |
| Style guide | 02 Foundations e 11 Content Guidelines |

Nenhuma cor, fonte, medida ou marca foi copiada.

## Limites desta auditoria

- As imagens de referência citadas no pedido não chegaram. Só a descrição escrita foi usada.
- As telas do storyboard usam dados fictícios. Loaders, actions e permissões são cobertos pelos testes de `apps/web`, não aqui.
- Não houve teste com leitor de tela, Safari, Firefox ou aparelho real.
- `apps/mobile`, `odoo-eop` e `/apresentacao/*` ficaram fora.
- A duplicação foi procurada por leitura. Pode haver casos menores fora da lista.
