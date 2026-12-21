# DESIGN-SYSTEM-CONSOLIDATION — auditoria comparativa dos 3 SOT

| Campo | Valor |
|---|---|
| Validação | **ORGANON-DS-VALIDATION-001 · NOT VERIFIED** (1 de 3 pares já compartilha a fonte de tokens) |
| Autoridade | [ADR-0001](../decisions/ADR-0001-organon-design-system.md) |
| Evidência bruta | [`audit.json`](./audit.json), gerado por `node scripts/ds-audit.mjs --json docs/design-system/audit.json` |
| Data | 2026-12-21 · revisão 2 (SOT principal = ADMIN_POLIS / Muse, confirmado pelo dono) |

> **Revisão 3 (2026-12-21, prevalece sobre o resto deste documento):** o POLIS site (Starlink) está fora do ORGANON. O ui, o design system e os componentes do ABAP estão fora. O SOT único é o ADMIN_POLIS (Landing + Dashboard), agora em `legacy/admin-polis`. O CLEMA é complementar só para as telas de apresentação mobile. Os caminhos `/home/user/ADMIN_POLIS` e `ABAP-MANEGEMENT/` citados abaixo passaram a ser `legacy/admin-polis/` e `legacy/abap/`. Rode `pnpm ds:audit` para os números atuais.

Legenda: **Fato** = medido pelo script ou lido no arquivo citado. **Premissa** = assumida, a confirmar. **Recomendação** = proposta.

## 0. Fontes auditadas

| SOT | Repositório (fato) | Escopo auditado |
|---|---|---|
| **POLIS Landing** (principal) | `l29963691-byte/ADMIN_POLIS` @ `3d4ae28`, clone local `/home/user/ADMIN_POLIS` | `src/landing`, `src/pages`, rota `/` |
| **POLIS Dashboard** | mesmo repositório | `src/workspace`, `viz`, `document`, `deliverables`, `presenter`, rota `/dashboard` |
| **CLEMA `/app`** | `LOOPAPPdev/ABAP-MANEGEMENT` (submódulo do ORGANON) | `clients/prj-01-cleansea/reference/design-handoff-cleansea-app/Cleansea App.dc.html` |
| POLIS site (complementar) | `LOOPAPPdev/POLIS` (submódulo) | `packages/tokens`, `packages/ui`, `apps/web` |
| ABAP (complementar) | `ABAP-MANEGEMENT/apps/abap` | `app/app.css`, `src/components`, `app/components` |

Premissa P1: o ADMIN_POLIS ainda não está no ORGANON. O script lê o clone local (`ADMIN_POLIS_DIR`).

## 1. Resultado em uma tela

```
                    TOKENS (fonte)                    ESTILO NAS TELAS                 COMPONENTES
POLIS Landing  ┐    94 · ADMIN_POLIS                  hex 4 · px 1 · style= 71         18 seções
               ├──► src/styles/tokens.css  ◄── FONTE ÚNICA (fato)     23 primitivas compartilhadas
POLIS Dashboard┘    (Muse)                            hex 0 · px 2 · style= 7          20 (workspace+viz)
CLEMA /app          348 · _ds_bundle.css (outro DS)   hex 36 · px 954 · style= 409     0 (HTML inline)
─────────────────────────────────────────────────────────────────────────────────────────────────
ORGANON             packages/design-system: AUSENTE · packages/ui: @repo/ui (starter)
```

**Conclusão (fato):**
- ✅ **Landing e Dashboard já compartilham uma fonte de tokens e 23 primitivas.** Os dois entram por um só ponto (`main.tsx` → `globals.css` → `@import './tokens.css'`). Todas as `var()` das duas áreas resolvem em `tokens.css` (0 referências órfãs). 10 tokens são usados pelas duas.
- ❌ **O CLEMA não compartilha nada.** Ele usa outro bundle (namespace `RiscoCognitivoBlog`), outro acento (`#0071E3`) e estilo inline em 409 atributos.
- ❌ **Nada disso está no ORGANON.** `packages/design-system` não existe e `packages/ui` é o starter.

## 2. Nível 1 — Tokens: origem por SOT

| Fundamento | POLIS Landing + Dashboard (Muse) | CLEMA /app | Diferença |
|---|---|---|---|
| Arquivo-fonte | `ADMIN_POLIS/src/styles/tokens.css` (94) + `src/design-system/tokens.ts` | `_ds/design-system-1a9a97b3…/_ds_bundle.css` (348) | 2 fontes |
| Formato | CSS manual com nível de confiança (`[obs]`, `[der]`, `proposto`) | CSS compilado de outro DS | — |
| Fundo / texto | `#FCFCFC` / `#111112` | `#FFFFFF` / `#1D1D1F` | ≠ |
| Ação | `#005AC0` | `#0071E3` (700 `#0066CC`) | ≠ |
| Erro / alerta | não existe (decisão aberta 3 do Muse) | `#D70015` / `#B25000` / sucesso `#248A3D` | ≠ (ADR DS-1, DS-2) |
| Fonte | Optimistic → `system-ui` | `-apple-system` (SF) | convergem no fallback |
| Raio | 999 · 12 · 16 · 24 | 4 · 6 · 8 · 10 · 12 · 16 · 28 | 12 e 16 iguais |
| Espaço | 4 → 96 | 4 6 8 10 12 14 16 20 24 | 4/8/12/16/24 iguais |
| Motion | 150/300/500 · `cubic-bezier(.2,0,0,1)` | 150–250 · drawer `cubic-bezier(.2,0,0,1)` | **mesma curva** |
| Toque | 48 (mín. 44) | 48 (mín. 44) | **igual** |
| Viewport móvel | 390×844 | 390×844 | **igual** |
| Dark | `#17171A` | `#000000` | ≠ |

**Divergências a resolver** (todas viram 1 token no `@organon/design-system`): fundo, texto, ação, dark, escala de raio, espaços intermediários 6/10/14/20 e a família de status (DS-1, DS-2).

**Divergência interna do Muse:** `ADMIN_POLIS/src/landing/mockups/geometry.ts:62` repete a rampa `--viz-1…4` como hex literais (`ART`). Ela deve ler os tokens.

## 3. Nível 2 — Componentes: mapa de equivalência

Base = primitivas do ADMIN_POLIS (fato: usadas pela Landing e pelo Dashboard).

| `@organon/ui` | Primitiva Muse (base) | Dashboard | CLEMA /app (comportamento a absorver) | Complementar |
|---|---|---|---|---|
| Button | `Button` | — | primária 48/52, terminal 52, motorista 56 | ABAP `button` |
| Input / Field | `Input` | — | 48 px, 16 px (sem zoom iOS), erro com `aria-live` | ABAP `input` |
| Card | `Card`, `GradientBorderCard` | — | card raio 12, padding 14 | ABAP `card` |
| StatusPill / Chip | `StatusPill`, `Chip`, `EvidenceTag` | — | status chip (ok/warn/bad/info/mute), tag SIMULADO | ABAP `badge` |
| SegmentedControl | `SegmentedControl` | — | segmentado 48 px | ABAP `tabs`, `toggle-group` |
| Accordion | `Accordion` | — | fluxo M04 por fase | — |
| Dialog / BottomSheet | `Dialog` | — | sheets, scrim, confirm sheet | — |
| Skeleton | `Skeleton` | — | — | — |
| Typography | `Heading`, `Text`, `SectionHeader` | — | escala 10–34 | POLIS site `Typography` |
| Layout | `Container`, `Section` | `RegionGrid`, `Region` | shell 390×844 | ABAP `resizable` |
| Navigation | — (Landing: `Navbar`, `Footer`) | `WorkspaceHeader`, `WorkspaceFooter`, `PipelineStepper` | header 56, bottom bar 68, drawer 296 | — |
| ListRow | `ListRow` | `DeliverablesList`, `OperationLog` | linhas de lista 48 | — |
| Table | — | `MatrixViz` (parcial) | histórico de coletas | **novo** |
| Toast | — | — | toast `aria-live` 3,2 s | **novo** |
| Tooltip | — | — | — | ABAP `tooltip` |
| Charts / Viz | — | `BarsViz`, `LinesViz`, `NetworkViz`, `MatrixViz`, `ListViz`, `RegionViz`, `Iceberg` | banda de insights com onda | POLIS site `ChartPreview` |

Contagem (fato): primitivas Muse 23 · seções Landing 18 · Dashboard 20 · CLEMA 0 reutilizáveis.

## 4. Nível 3 — Fundamentos e padrões

| Regra | POLIS Landing + Dashboard | CLEMA /app | Estado |
|---|---|---|---|
| DNA visual | CLAUDE.md §4.5 (8 regras) | README "Shared patterns" | Muse é a base; CLEMA adiciona densidade |
| Estados | §4.3: 6 estados por forma + ícone + texto | estados de tela por papel | **convergir** no contrato do Muse |
| Grid | grade 3×2 + breakpoints 768/1024/1280 | coluna única 390 | Muse + regras móveis do CLEMA |
| Acessibilidade | §9: foco, `aria-live`, axe, toque 44–48 | toque ≥ 44, `aria-live`, reduced-motion | conteúdo converge; falta fonte única |
| Motion | §8: só comunica estado | durações 150–250, reduced-motion zera | converge |

**Recomendação:** os fundamentos do Muse (§4–§9 do CLAUDE.md do ADMIN_POLIS) viram `packages/design-system/foundations/`. O CLEMA acrescenta `foundations/mobile.md`. O POLIS site fornece o formato dos arquivos (`design-system/foundations/*.md`) e os testes de contraste.

## 5. Nível 4 — Implementação (consumo real no ORGANON)

| App | Declara | Importa de fato | Avaliação |
|---|---|---|---|
| `apps/web` (Next) | `@polis/ui`, `@polis/tokens` | `@polis/ui`, `@polis/ui/base.css` | consome o POLIS site (**complementar**), não o SOT |
| `apps/mobile` (Expo) | `@organon/cleansea-tokens` | `@organon/cleansea-tokens/native` | consome tokens CLEMA com acento `#0071E3` (**diverge do SOT**) |
| `apps/polis-landing`, `apps/polis-dashboard`, `apps/clema` | — | — | **não existem** |

## 6. Matriz de auditoria dos 3 SOT

| Critério | CLEMA | POLIS Landing | POLIS Dashboard | Evidência |
|---|---|---|---|---|
| Tokens compartilhados | ❌ | ⚠️ no ADMIN_POLIS, não no ORGANON | ⚠️ idem | §1: Landing ↔ Dashboard = 1 fonte; CLEMA à parte |
| Tipografia oficial | ⚠️ SF (fallback igual) | ⚠️ Optimistic → system-ui | ⚠️ idem | §2: só o fallback coincide |
| Paleta semântica | ❌ `#0071E3` | ⚠️ `#005AC0` | ⚠️ `#005AC0` | §2 |
| Componentes `@organon/ui` | ❌ | ❌ | ❌ | §5: pacote não existe |
| Layouts compartilhados | ❌ | ⚠️ primitivas `Container`/`Section` | ⚠️ idem | §3 |
| Responsividade padronizada | ⚠️ 390×844 | ⚠️ 768/1024/1280 + 390×844 | ⚠️ idem | §2, §4 |
| Acessibilidade | ⚠️ README | ⚠️ axe local | ⚠️ axe local | só no repositório de origem |
| Testes de regressão | ❌ | ⚠️ local | ⚠️ local | nenhum no ORGANON |

⚠️ = existe na origem, mas não está verificado no ORGANON.

## 7. Critério de aceite

**ORGANON-DS-VALIDATION-001 = DONE** quando os controles abaixo passarem no CI do ORGANON:

| Controle | Como provar (automatizável) | Estado |
|---|---|---|
| Token audit | `ds-audit`: 1 fonte de tokens; 0 definições `--*` fora de `packages/design-system` | ❌ 2 fontes nos SOT (+2 complementares) |
| Dependency audit | os 3 apps declaram `@organon/design-system` e `@organon/ui` `workspace:*`; 1 versão no lockfile | ❌ |
| Component audit | 0 componentes equivalentes (§3) fora de `packages/ui` | ❌ |
| CSS audit | `ds-audit`: hex = 0, `style=` = 0 e px fora de tokens = 0 nos apps | ❌ CLEMA 36/409/954 · Landing 4/71/1 |
| Visual regression | Playwright: capturas de referência de cada SOT dentro do limiar | ❌ sem baseline |
| Build audit | `turbo run build` dos 3 apps verde | ❌ apps ausentes |
| Accessibility audit | axe sem violações sérias nas telas dos 3 apps | ❌ |
| Theme audit | light/dark: AA em todos os pares semânticos | ⚠️ pares do ADR calculados: todos ≥ 5,07:1 |
| **Propagação** | mudar `color.action` → build dos 3 → o CSS de cada app muda e a captura mostra a nova cor, sem editar os apps | ❌ |

## 8. O que precisa ser migrado (lista objetiva)

| # | Ação | Origem → destino | Depende de |
|---|---|---|---|
| 1 | Importar o ADMIN_POLIS com histórico | `l29963691-byte/ADMIN_POLIS` → `apps/polis` (Landing + Dashboard), `git subtree` | — |
| 2 | Criar `@organon/design-system`: reescrever `tokens.css` do Muse em DTCG; compilar com o pipeline do POLIS site | `ADMIN_POLIS/src/styles/tokens.css` + `POLIS/packages/tokens/build.mjs` → `packages/design-system/tokens` | 1 |
| 3 | Aprovar DS-1, DS-2 e DS-3 e criar os tokens de status | ADR-0001 → `tokens/colors.json` | dono |
| 4 | Criar os temas `light`, `dark` e `mobile` (densidade CLEMA) | §2 → `themes/` | 2 |
| 5 | Portar os fundamentos | Muse §4–§9 + README CLEMA → `foundations/` | 2 |
| 6 | Substituir `@repo/ui` por `@organon/ui` a partir das 23 primitivas Muse | `ADMIN_POLIS/src/design-system/primitives` → `packages/ui/primitives` | 2 |
| 7 | Criar os componentes novos: Table, Toast, BottomSheet, Tooltip, AppShell móvel | CLEMA + ABAP → `packages/ui/components` | 6 |
| 8 | Mover a dataviz e o workspace | `ADMIN_POLIS/src/viz`, `src/workspace` → `packages/ui/charts` + `apps/polis-dashboard` | 6 |
| 9 | Ler a rampa do `ART` em `geometry.ts` dos tokens | `geometry.ts:62` | 2 |
| 10 | Reconstruir o CLEMA `/app` sobre `@organon/ui` | `Cleansea App.dc.html` → `apps/clema` (web) + `apps/mobile` | 7 |
| 11 | Aposentar `@organon/cleansea-tokens` e o `apps/web` (Next + POLIS site) | `packages/cleansea-tokens`, `apps/web` | 2, 10 |
| 12 | Pôr os controles do §7 no CI | `scripts/ds-audit.mjs` + Playwright | 8, 10 |

## 9. Limites desta auditoria

- As contagens são estáticas (regex). Elas mostram a origem, não o resultado renderizado.
- O uso de tokens via classes Tailwind (`bg-action`) não entra na contagem de `var()`. Ele passa pelo `@theme` do `globals.css`, que lê `tokens.css`.
- O CLEMA carrega `_ds_bundle.js` (1,5 MB, ~74 componentes), mas a tela usa estilo inline. Não auditei o uso em tempo de execução.
- A revisão 1 deste relatório tratava o POLIS site (Starlink) como SOT principal. O dono corrigiu para o ADMIN_POLIS (Muse).
