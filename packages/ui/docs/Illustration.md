# Handoff · Ícones semânticos e ilustrações temáticas

## Visão geral
```text
Archive.zip
├─ ICON_COMPONENTS/ (10 capturas)  ─► inventário de significados ─► semantic-icons.json ─► <SemanticIcon> (Lucide)
└─ ICONS/ (kit, 200 slugs)         ─► illustrations/manifest.json + svg/ ─► sprite ─► <Illustration>
                                                     └─ SVG pendente → Lucide da categoria (fallback)
```
- **Fato:** as capturas de ICON_COMPONENTS mostram uma biblioteca de símbolos de terceiros. A arte não foi copiada; cada significado usa um ícone Lucide (ISC).
- **Fato:** 200 de 200 ilustrações têm SVG: 2 do kit, 5 âncoras e 193 dos lotes 1–10 (`illustrations/batch/`). Todas passam no lint.
- **Fato:** o dono aprovou as 200 em 2026-12-22 (status `aprovado`, campo `aprovacao` no manifest). O agente só registrou.
- **Fato:** na auditoria de 2026-12-22 (P2), 5 artes tinham pouco contraste no fundo claro (`envio`, `codigo-de-barras`, `transporte-escolar`, `telecomunicacoes`, `animais-domesticos-gatos`). Foram redesenhadas e voltaram a `rascunho` (campo `revisao`): aguardam nova aprovação de pessoa.
- **Fato:** a ilustração é desenhada sobre uma placa `--illus-bg` (branca) em qualquer tema: no escuro, o azul-marinho e a tinta sumiriam (P1).
- **Fato:** `--illus-blue` agora referencia o azul da marca #2965B0 (DS-ICON-1). O SVG-fonte guarda #2F55C9 (`sourceHex`) para manter a proveniência C2PA dos originais.
- **Fato:** o sprite é inserido uma vez na página (`ensureIllustrationSprite`). Com `<use>` para arquivo externo, o Safari não resolve o filtro `url(#rough-…)` e não desenha nada.
- **Fato:** 47 chaves novas (`governo.*`, `politicas.*`) ligam políticas públicas às ilustrações.

## Tokens usados
| Token | Valor | Uso |
|---|---|---|
| `--illus-red` | #E2452F | Destaque principal |
| `--illus-blue` | #2F55C9 | Corpo, água, saúde |
| `--illus-navy` | #1B1E6B | Silhuetas, prédios |
| `--illus-ink` | #111111 | Linhas, sombras |
| `--illus-yellow` | #F2C230 | Acento pontual |
| `--illus-green` | #3E7A4A | Acento raro |
| `--illus-size-sm/md/lg` | 32 / 64 / 128 px | Lista · card · infográfico |
| `--color-action-soft`, `--color-action`, `--radius-panel` | tema | Tile de fallback |

## Componentes
| Componente | Props | Notas |
|---|---|---|
| `SemanticIcon` | `name` (chave), `variant` `ui`\|`illustration`, `illustrationSize`, `label`, `decorative`, `className` | Padrão `size-5`, traço 1.75 |
| `Illustration` | `name` (slug), `size` `sm`\|`md`\|`lg`, `label`, `decorative` | `<use href="sprite#slug">`; o sprite nunca é data URI (`?no-inline`) |
| `resolveIcon(name)` | chave | Devolve `{ icon, label, group, illustration? }` para gráficos e listas |

## Estados
| Elemento | Estado | Comportamento |
|---|---|---|
| Illustration | `rascunho` ou `aprovado` | SVG do sprite com as cores dos tokens |
| Illustration | `pendente` | Tile `bg-action-soft` com o Lucide da categoria, mesmo rótulo |
| Ambos | `decorative` | `aria-hidden`, fora da árvore acessível |
| Ambos | padrão | `role="img"` + `aria-label` (rótulo do registro ou `label`) |

## Responsivo
Os ícones não mudam por breakpoint. Escolha o tamanho pelo contexto: `sm` em listas, `md` em cards, `lg` em infográficos.

## Casos de borda
- **Slug sem SVG:** cai no fallback e não quebra.
- **Categoria nova no manifest:** `node scripts/icons.mjs` falha até a categoria ganhar um ícone.
- **Chave inexistente:** erro de tipo (`SemanticIconName`); em tempo de execução, use `isSemanticIconName`.
- **Cor fora da paleta:** o lint do DS (`pnpm --filter @organon/design-system illustrations:lint`) falha.

## Movimento
Nenhum. Ícones não animam.

## Acessibilidade
- O `alt` descreve a política, não o desenho ("Água potável / torneira").
- Contraste mínimo de 3:1 contra o fundo (WCAG 1.4.11).
- O ícone não recebe foco. O foco fica no botão ou link que o contém.

## Fluxo para novos ícones
1. Ilustração: criar `packages/design-system/illustrations/svg/<slug>.svg`, mudar o `status` no manifest e rodar o build do DS.
2. Ícone de UI: acrescentar a chave em `src/icons/semantic-icons.json` e rodar `node scripts/icons.mjs`.
3. `pnpm test` confere o lint, o sprite, o registro e os docs.
