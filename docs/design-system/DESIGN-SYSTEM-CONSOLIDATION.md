# DESIGN-SYSTEM-CONSOLIDATION — auditoria comparativa dos 3 SOT

| Campo | Valor |
|---|---|
| Validação | **ORGANON-DS-VALIDATION-001 · NOT VERIFIED** |
| Autoridade | [ADR-0001](../decisions/ADR-0001-organon-design-system.md) |
| Evidência bruta | [`audit.json`](./audit.json), gerado por `node scripts/ds-audit.mjs --json docs/design-system/audit.json` |
| Data | 2026-12-21 |

Legenda: **Fato** = medido pelo script ou lido no arquivo citado. **Premissa** = assumida, a confirmar. **Recomendação** = proposta.

## 0. Premissas

- **P1.** "POLIS Landing" = repositório `LOOPAPPdev/POLIS` (Astro, Worker `polis`). O Worker `polis-landing` do ADMIN_POLIS usa Muse e entra como POLIS Dashboard / Muse. *Confirmar se o SOT principal for outro.*
- **P2.** O POLIS Dashboard foi auditado no clone local `/home/user/ADMIN_POLIS` (commit `3d4ae28`). Ele ainda não está no ORGANON.
- **P3.** O CLEMA `/app` é `ABAP-MANEGEMENT/clients/prj-01-cleansea/reference/design-handoff-cleansea-app/Cleansea App.dc.html`, servido pelo Worker `clema` (`wrangler.jsonc`). **A origem Git está identificada.**

## 1. Resultado em uma tela

```
                 TOKENS (fonte)            ESTILO NAS TELAS                     COMPONENTES
POLIS Landing    266 · DTCG→Style Dict.    hex 0 · px 2 · var() 92              47 (@polis/ui)
POLIS Dashboard   85 · tokens.css manual   hex 0 · px 16 · style= 82            39 (primitives+viz)
CLEMA /app       441 · bundle de outro DS  hex 36 · px 954 · style= 409         0 (HTML inline)
ABAP (admin)      58 · app.css shadcn      hex 0 · px 10                        20 (shadcn+canvas)
                 └── 4 fontes, 4 famílias tipográficas, 4 acentos ──┘
ORGANON          packages/design-system: AUSENTE · packages/ui: @repo/ui (starter)
```

**Conclusão (fato):** hoje **não existe** design system homogêneo. Os três SOT têm fontes de tokens, tipografia e componentes diferentes. Nenhum deles consome `packages/design-system` (que não existe) nem `@organon/ui` (que não existe).

## 2. Nível 1 — Tokens: origem por SOT

| Fundamento | POLIS Landing | POLIS Dashboard | CLEMA /app | ABAP |
|---|---|---|---|---|
| Arquivo-fonte | `POLIS/design-system/tokens/*.tokens.json` → `packages/tokens/dist/*.css` | `ADMIN_POLIS/src/styles/tokens.css` + `src/design-system/tokens.ts` | `_ds/design-system-1a9a97b3…/_ds_bundle.css` (namespace `RiscoCognitivoBlog`) | `apps/abap/app/app.css` |
| Formato | DTCG + Style Dictionary, `--polis-*` | CSS manual, sem prefixo | CSS compilado de outro DS | HSL shadcn, sem prefixo |
| Família | NeoDIN → **D-DIN** | Optimistic → `system-ui` | `-apple-system` (SF) | DM Sans / DM Mono |
| Acento | branco (dark) · `#0066cc` (light) | `#005AC0` | `#0071e3` (700 `#06c`) | neutro `0 0% 9%` |
| Erro | `#d70015` | **não existe** (erro = preto) | `#d70015` | `0 84.2% 60.2%` |
| Espaço | 4 → 192 (8 pt) | 4 → 96 | 4 6 8 10 12 14 16 20 24 | Tailwind padrão |
| Raio | 4 · 6 · pílula | 12 · 16 · 24 · pílula | 4 → 28 | `--radius` shadcn |
| Motion | 150 / 500 ms | 150 / 300 / 500 ms | 150 → 250 ms | — |
| Breakpoints | 390 / 768 / 1024 / 1440 | 768 / 1024 / 1280 | frame 390 | Tailwind padrão |
| Tema padrão | **dark** (+ light) | light (+ dark preparado) | light + dark | light |

**Convergências medidas** (base da consolidação no ADR): `#0066cc`, `#d70015`, espaço 4/8/12/16/24, 150 ms, viewport de 390.

**Divergências sem justificativa** (precisam de token único): 4 famílias tipográficas, 4 acentos, 3 escalas de raio, tema padrão dark × light.

## 3. Nível 2 — Componentes: mapa de equivalência

| Componente ORGANON (`@organon/ui`) | POLIS Landing | POLIS Dashboard | CLEMA /app | ABAP | Base proposta |
|---|---|---|---|---|---|
| Button | `Button`, `IconButton` | `Button` | botão primário 48/52 inline | `button` | POLIS + estados do Dashboard + alturas do CLEMA |
| Input / Field | `Field` | `Input` | input 48 px, 16 px | `input` | POLIS |
| Card | `Card` | `Card`, `GradientBorderCard` | card inline (raio 12) | `card` | POLIS |
| Chip / Status / Tag | `Chip` | `Chip`, `StatusPill`, `EvidenceTag` | status chip + tag SIMULADO | `badge`, `badges` | Dashboard (semântica) |
| Tabs / Segmented | `Tabs`, `FilterChips` | `SegmentedControl` | segmentado 48 px | `tabs`, `toggle-group` | Dashboard |
| Navigation | `SiteHeader`, `SiteFooter` | `WorkspaceHeader`, `PipelineStepper` | header 56 + bottom bar 68 + drawer | — | POLIS (site) + CLEMA (app shell) |
| Dialog / Sheet | — | `Dialog` | sheets, scrim, confirm sheet | — | Dashboard + CLEMA (BottomSheet) |
| Accordion | — | `Accordion` | fluxo M04 | — | Dashboard |
| Table | — | `MatrixViz` (parcial) | tabelas de histórico | — | **novo** (CLEMA + ABAP) |
| Toast | — | — | toast `aria-live` | — | **novo** (CLEMA) |
| Skeleton | — | `Skeleton` | — | — | Dashboard |
| Tooltip | — | — | — | `tooltip` | ABAP |
| Charts / Viz | `ChartPreview`, `CausalMap`, `CycleDiagram` | `BarsViz`, `LinesViz`, `NetworkViz`, `MatrixViz`, `ListViz`, `RegionViz`, `Iceberg` | banda de onda / insights | `diagram-view` (canvas) | Dashboard |
| Typography | `Typography` | `Heading`, `Text` | — | — | POLIS |
| Layout / Section | `Section`, `Grids` | `Section`, `Container`, `RegionGrid` | shell 390×844 | `resizable` | POLIS + Dashboard |

Contagem (fato, `audit.json`): POLIS 47 · Dashboard 39 · ABAP 20 · CLEMA 0 componentes reutilizáveis.

## 4. Nível 3 — Fundamentos e padrões

| Regra | POLIS Landing | POLIS Dashboard | CLEMA /app | Estado |
|---|---|---|---|---|
| Hierarquia | `foundations/typography.md` | CLAUDE.md §4.4 | README do handoff | 3 regras distintas |
| Grid | `foundations/grid-layout.md` (12 col.) | grade 3×2 + breakpoints próprios | coluna única 390 | 3 regras distintas |
| Acessibilidade | `foundations/accessibility-hig.md` (WCAG 2.2 AA + HIG) | CLAUDE.md §9 (axe) | toque ≥ 44, `aria-live` | convergem no conteúdo, não na fonte |
| Estados | 7 estados obrigatórios (POLIS CLAUDE.md §6.3) | 6 estados de workflow (§4.3) | estados de tela no README | sem contrato único |
| Motion | `foundations/motion.md` | CLAUDE.md §8 | lista de durações | convergem em 150 ms + reduced-motion |

**Recomendação:** os fundamentos do POLIS (`design-system/foundations/*.md`) viram a base de `packages/design-system/foundations/`. O Dashboard e o CLEMA acrescentam seções (dataviz, estados de workflow, shell móvel).

## 5. Nível 4 — Implementação (consumo real no ORGANON)

| App | Declara | Importa de fato | Hex locais | Avaliação |
|---|---|---|---|---|
| `apps/web` (Next) | `@polis/ui`, `@polis/tokens`, `@repo/ui` | `@polis/ui`, `@polis/ui/base.css` | 0 | consome POLIS **direto**, não `@organon/*` |
| `apps/mobile` (Expo) | `@organon/cleansea-tokens` | `@organon/cleansea-tokens/native` | 0 | consome um pacote **transitório** |
| `apps/docs` (starter) | `@repo/ui` | `@repo/ui/button` | 8 | starter, fora do escopo |
| `apps/clema`, `apps/polis-landing`, `apps/polis-dashboard` | — | — | — | **não existem** |

## 6. Matriz de auditoria dos 3 SOT

| Critério | CLEMA | POLIS Landing | POLIS Dashboard | Evidência |
|---|---|---|---|---|
| Tokens compartilhados | ❌ | ❌ | ❌ | §2: 3 fontes diferentes; `packages/design-system` ausente |
| Tipografia oficial | ❌ | ❌ | ❌ | §2: SF · D-DIN · Optimistic |
| Paleta semântica | ❌ | ❌ | ❌ | §2: `#0071e3` · `#0066cc` · `#005AC0` |
| Componentes `@organon/ui` | ❌ | ❌ | ❌ | §5: pacote não existe |
| Layouts compartilhados | ❌ | ❌ | ❌ | §4: 3 grids |
| Responsividade padronizada | ❌ | ❌ | ❌ | §2: 3 conjuntos de breakpoints |
| Acessibilidade | ⚠️ README | ✅ local (axe + Playwright) | ✅ local (axe) | só testes locais de cada repo |
| Testes de regressão | ❌ | ⚠️ local (79 testes `@polis/ui`) | ⚠️ local | nenhum teste no ORGANON cobre os 3 |

## 7. Critério de aceite

**ORGANON-DS-VALIDATION-001 = DONE** quando os 8 controles abaixo passarem no CI do ORGANON:

| Controle | Como provar (automatizável) | Estado |
|---|---|---|
| Token audit | `ds-audit`: 1 fonte de tokens; 0 definições `--*` fora de `packages/design-system` | ❌ 4 fontes |
| Dependency audit | os 3 apps declaram `@organon/design-system` e `@organon/ui` `workspace:*`; `pnpm why` mostra 1 versão | ❌ |
| Component audit | 0 componentes equivalentes fora de `packages/ui` (lista do §3) | ❌ |
| CSS audit | `ds-audit`: hex = 0, `style=` = 0 e px fora de tokens = 0 nos apps | ❌ CLEMA: 36 / 409 / 954 |
| Visual regression | Playwright: capturas de referência de cada SOT dentro do limiar | ❌ sem baseline |
| Build audit | `turbo run build --filter=clema --filter=polis-landing --filter=polis-dashboard` verde | ❌ apps ausentes |
| Accessibility audit | axe sem violações sérias nas telas dos 3 apps | ❌ |
| Theme audit | light/dark: contraste AA de todos os pares semânticos (reusar `contrast.mjs` do POLIS) | ⚠️ só POLIS (40/40) |
| **Propagação** | mudar `accent` → build dos 3 → hash do CSS de cada app muda e a captura mostra a nova cor, sem editar os apps | ❌ |

## 8. O que precisa ser migrado (lista objetiva)

| # | Ação | Origem → destino | Depende de |
|---|---|---|---|
| 1 | Criar `@organon/design-system` com o pipeline DTCG do POLIS | `POLIS/design-system/tokens` + `packages/tokens/build.mjs` → `packages/design-system/tokens` | ADR-0001 |
| 2 | Definir tokens semânticos únicos (acento, erro, fonte, raio) com os valores do ADR | ADR-0001 → `tokens/*.json` | aprovação dos valores `proposto` |
| 3 | Criar temas de produto: `polis` (dark institucional), `app` (light), `mobile` (densidade CLEMA) | §2 → `themes/` | 2 |
| 4 | Portar os fundamentos | `POLIS/design-system/foundations/*.md` + Muse §4.3/§8/§9 + README CLEMA → `foundations/` | 1 |
| 5 | Substituir `@repo/ui` por `@organon/ui` e reconstruir os 15 componentes do §3 | §3 → `packages/ui` | 2 |
| 6 | Migrar a dataviz do Dashboard | `ADMIN_POLIS/src/viz/*` → `packages/ui/charts` | 5 + importação do ADMIN_POLIS |
| 7 | Importar o ADMIN_POLIS para o ORGANON | `l29963691-byte/ADMIN_POLIS` → `apps/polis-dashboard` (subtree) | autorização já dada pelo dono |
| 8 | Reconstruir o CLEMA `/app` como app real | `Cleansea App.dc.html` (409 `style=`) → `apps/clema` + `apps/mobile` | 5 |
| 9 | Reconstruir o POLIS Landing | `POLIS/apps/web` → `apps/polis-landing` | 5 |
| 10 | Aposentar `@organon/cleansea-tokens` e o consumo direto de `@polis/*` | `packages/cleansea-tokens`, `apps/web` | 1–3 |
| 11 | Pôr os 9 controles do §7 no CI | `scripts/ds-audit.mjs` + Playwright | 7–9 |

## 9. Limites desta auditoria

- As contagens são estáticas (regex). Elas mostram a origem, não o resultado renderizado.
- O CLEMA `_ds_bundle.js` (1,5 MB, ~74 componentes do DS `RiscoCognitivoBlog`) é carregado pelo HTML, mas a tela usa estilo inline. Não auditei quais componentes do bundle são usados em tempo de execução.
- O ABAP entra como referência complementar (admin). Ele não é um dos 3 SOT.
