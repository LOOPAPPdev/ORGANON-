# Auditoria · Acessibilidade (WCAG 2.1 AA), Apple HIG e design concorrente

**Data:** 2026-12-22 · **Alvo:** produção `organon.adm-loop-app.workers.dev`, 11 rotas, com login · **Frames:** desktop 1280 e iPhone 14 (390×844) · **Ferramentas:** axe-core 4.14 + medições Playwright (Chromium). Dados brutos: `2026-12-22-medicoes.json`.

```text
              WCAG 2.1 AA            Apple HIG                 Design concorrente
app web  ──►  axe: 0 violações  ──►  alvos < 44 pt          ─►  3 azuis · 3 sistemas de ícone
              2.5.8 parcial          sem Dark Mode automático    2 marcas no mesmo fluxo
/apresentação ─► 2 falhas sérias     sem Dynamic Type real       texto em inglês e lorem
```

## Resumo
| Gravidade | Qtde | Onde |
|---|---|---|
| 🔴 Crítico | 2 | Navegação móvel com sobreposição; ilustrações somem no tema escuro |
| 🟠 Maior | 8 | Alvos < 44 pt, Dark Mode, Dynamic Type, contraste de ilustração e dataviz, cabeçalho "Entrar" logado, inglês/lorem, `/apresentacao` |
| 🟡 Menor | 6 | Safe area, checkbox 13 px, links baixos, rótulo "Login", texto 12 px, raster do logo |

**Limites (fato):** não testei com VoiceOver nem em WebKit/Safari real; o Odoo (`odoo-eop`) não está publicado e ficou fora. Achados de leitor de tela são inferidos do DOM.

## 1. WCAG 2.1 AA
### Perceptível
| # | Achado | Critério | Grav. | Evidência | Recomendação |
|---|---|---|---|---|---|
| P1 | Ilustrações `navy` e `ink` no tema escuro: 1,23:1 e 1,06:1 contra o fundo; `blue` 2,78:1 | 1.4.11 | 🔴 | cálculo com tokens dark | Criar `--illus-*` no `themes/dark.json` ou pôr a ilustração sempre num tile claro |
| P2 | `--illus-yellow` 1,61:1 no fundo claro; ícones só amarelos (`animais-domesticos-gatos`, `transporte-escolar`, `alimentacao`) perdem a silhueta | 1.4.11 | 🟠 | cálculo | Contorno ou base `ink`/`navy` nesses slugs, ou tile `navy` |
| P3 | `--viz-3` 2,01:1 e `--viz-4` 1,40:1 contra o fundo | 1.4.11 | 🟠 | cálculo | Usar só como preenchimento com borda ou rótulo; recalcular a rampa a partir do azul BRAND-1 (pendência BRAND-1b) |
| P4 | `/apresentacao`: `.tag` com contraste insuficiente (6 nós) | 1.4.3 | 🟠 | axe `color-contrast` | Exceção ADR-0003 (clone byte a byte). Decidir se a exceção cobre acessibilidade |
| P5 | `/polis` tem texto em inglês ("Log in", "Learn more", "Terms") e lorem ("lorem notifications… wallet address") numa página `lang="pt-BR"` | 3.1.2 | 🟠 | medição DOM | Traduzir e remover lorem; ou marcar `lang="en"` nos trechos |
| P6 | Logotipo como PNG raster (lockup 1745 px) | — (logotipo é isento de 1.4.3) | 🟡 | `brand/` | Pedir SVG ao Canva Pro (pendência) |

### Operável
| # | Achado | Critério | Grav. | Evidência | Recomendação |
|---|---|---|---|---|---|
| O1 | Navegação superior no iPhone: itens colados e sobrepostos ("Apresentação" sobre "Administração") | 1.4.10 / HIG | 🔴 | captura `2026-12-22-iphone-hub-dashboard.png` | Tab bar inferior (máx. 5) + "Mais", ou rolagem horizontal com `gap` e máscara |
| O2 | Alvos < 24 px reais: checkbox `template` 13×13 (`/projects`), link "Learn more" 15 px, "Ver planilha" 19 px, links 16 px em `/apresentacao` | 2.5.8 (AA 2.2) | 🟡 | medição | `min-h-6` e área de toque estendida; checkbox com label clicável de 44 pt |
| O3 | Skip links medem 1×1 px | — | ✅ falso positivo | visível só no foco, correto | Nada |
| O4 | Foco "invisível" em `input` | 2.4.7 | ✅ falso positivo | o anel está no wrapper (`focus-within:ring-action`) | Nada |
| O5 | Reduce Motion | 2.3.3 | ✅ passa | 0 animações com `prefers-reduced-motion: reduce` | — |
| O6 | Reflow a 320 px | 1.4.10 | ✅ passa | `scrollWidth = 320` em 4 rotas | — |

### Compreensível / Robusto
| # | Achado | Critério | Grav. | Evidência | Recomendação |
|---|---|---|---|---|---|
| U1 | Cabeçalho mostra "Entrar" com a sessão ativa (desktop, iPhone e iPad) | 3.2.4 consistência | 🟠 | capturas | Ler a sessão no loader do layout; trocar por menu da conta |
| U2 | Cards do hub dizem "Login" (inglês) mesmo logado | 3.1.2 | 🟡 | captura | "Requer login" ou ocultar quando logado |
| R1 | `/apresentacao`: 12 links com nome acessível diferente do texto visível | 2.5.3 | 🟠 | axe `label-content-name-mismatch` | Exceção ADR-0003 a decidir (igual P4) |
| R2 | App principal: 0 violações axe (wcag2a/aa/21aa + best-practice) em 10 rotas × 2 frames | 4.1.2 | ✅ | axe | — |

## 2. Apple HIG
| # | Diretriz HIG | Estado | Grav. | Evidência | Recomendação |
|---|---|---|---|---|---|
| H1 | Alvos de toque ≥ 44×44 pt | ❌ sistêmico | 🟠 | iPhone: `/polis/dashboard` 13 de 20 alvos < 44; `Button` md = 36 px; fases do stepper 36×36 | Token `--control-min: 2.75rem` no DS; `Button` md 44 no móvel; área de toque estendida em ícones |
| H2 | Dark Mode segue o sistema | ❌ | 🟠 | `prefers-color-scheme: dark` → fundo continua `#FBFAFA`; `data-theme` só no toggle do DS | `@media (prefers-color-scheme: dark)` mapeando para o tema dark + escolha manual persistida |
| H3 | Dynamic Type | ⚠️ parcial | 🟠 | a tipografia escala com `rem` (16→32 px), mas a raiz é 16 px fixo: o ajuste de texto do iOS não chega | `html { font: -apple-system-body }` no Safari, com fallback; testar no iPad |
| H4 | Tamanho mínimo de texto (11 pt) | ✅ | — | menor texto 12 px; 0 textos < 11 | — |
| H5 | Texto do corpo | ⚠️ | 🟡 | corpo 16 px; o padrão iOS é 17 pt | Aceitável na web; avaliar `--font-body` 17 px só no móvel |
| H6 | Safe areas | ⚠️ | 🟡 | `MobileShell` usa `env(safe-area-inset-bottom)`, mas o viewport não tem `viewport-fit=cover` (o valor fica 0) | Adicionar `viewport-fit=cover` em `root.tsx` |
| H7 | Navegação: tab bar no iPhone, sidebar no iPad | ❌ | 🔴 | O1; o iPad mostra a sidebar vazia | Ver O1; no iPad, sidebar com destinos |
| H8 | Reduce Motion | ✅ | — | O5 | — |
| H9 | Ícones SF Symbols | ✅ por decisão | — | Lucide no lugar (licença); peso de traço 1.75 | Manter; documentar equivalência de peso (Regular ≈ 1.75) |

## 3. Design concorrente (conflitos entre fontes)
| # | Conflito | Fontes em disputa | Grav. | Recomendação |
|---|---|---|---|---|
| C1 | **Três azuis**: marca `#2965B0`, ilustração `#2F55C9`, rampa dataviz derivada do azul antigo `#005AC0` | `colors.json` · `illustration.json` · `viz.json` | 🟠 | Decidir DS-ICON-1 e BRAND-1b: um azul-mãe e rampas derivadas dele |
| C2 | **Duas marcas no mesmo fluxo**: lockup ÓRGANON no shell, símbolo "P." do POLIS no dashboard | shell · POLIS Engine | 🟠 | Regra de arquitetura de marca: subproduto usa "ÓRGANON · POLIS" ou o símbolo Ó com descritor |
| C3 | **Três linguagens de ícone**: Lucide (traço), ilustrações (colagem chapada), referência SF Symbols | `@organon/ui` · `illustrations/` | 🟡 | Regra já escrita (UI = Lucide, card/infográfico = ilustração); proibir os dois no mesmo componente |
| C4 | **DS paralelo** em `/apresentacao` (fontes em px, sem rem, contraste reprovado) | ADR-0003 × ADR-0001 | 🟠 | Decidir se a exceção visual inclui acessibilidade; se não, corrigir só contraste e nomes |
| C5 | **Odoo** com Bootstrap próprio, tematizado só por variáveis | `eop_theme` × DS | 🟡 | Auditar quando o Odoo for publicado; o `sync-ds` cobre só cores, fontes e raios |
| C6 | **Idiomas misturados**: pt-BR no shell, inglês no POLIS ("Systems Thinking", "Log in") | conteúdo legado do SOT | 🟠 | Glossário pt-BR; manter termos técnicos só com tradução |
| C7 | **Maturidade dos tokens**: 64 `proposto` contra 16 `aprovado` (de 139) | `TOKENS.md` | 🟡 | Rodada de aprovação dos tokens usados em produção |

## 4. Prioridades
1. **O1/H7 Navegação móvel** — afeta todo usuário de iPhone e bloqueia o acesso a áreas.
2. **P1 Ilustrações no escuro** — some a informação dos cards no tema dark.
3. **H1 Alvos de 44 pt** — um token e um ajuste no `Button` corrigem quase tudo.
4. **U1 Estado de sessão no cabeçalho** — confunde quem já entrou.
5. **H2/H3 Dark Mode e Dynamic Type do sistema** — conformidade HIG.
6. **C1/C2 Um azul e uma regra de marca** — decisões de pessoa, sem código.
7. **P5/C6 Idioma e lorem** no POLIS.
8. Menores: O2, H6, U2, P2, P3, P6.

## Próximo teste manual (não feito)
VoiceOver no iPad e no iPhone (rotor, ordem de leitura, anúncios), zoom de 200% no Safari e o ajuste de Tamanho do Texto no iOS.
