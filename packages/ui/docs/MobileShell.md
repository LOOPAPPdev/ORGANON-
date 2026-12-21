# MobileShell

**Fonte:** `src/layouts/MobileShell.tsx`

Shell móvel 390×844 (comportamento CLEMA, pele SOT) + `MobileNavItem`.

## Variantes
raiz (menu → drawer) · pilha > 1 (`onBack` → Voltar)

## Props
`title` · `subtitle?` · `onBack?` · `actions?` · `bottomBar?` · `drawer?` · `drawerOpen?`/`onDrawerOpenChange?` · rótulos

## Estados
drawer aberto/fechado · item ativo (`aria-current=page`)

## Acessibilidade
Header `--mobile-header-h` (56), bottom bar `--mobile-bottom-bar-h` (68), drawer `--mobile-drawer-w` (296), alvos `--mobile-touch` (48), padding `--mobile-content-pad`. Drawer = dialog modal, foco preso, Esc/scrim fecham, foco volta ao menu. Alvos ≥ 48.

## Do
Ação central da bottom bar abre um `BottomSheet` de ações rápidas.

## Don't
Não use as cores do CLEMA (#0071E3): tudo vem dos tokens do SOT.
