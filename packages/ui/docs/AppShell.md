# AppShell

**Fonte:** `src/layouts/AppShell.tsx`

Layout global web: barra · rail opcional · sidebar · canvas · inspetor · tab bar · rodapé.

## Variantes
com/sem `nav` (sidebar ≥ lg), com/sem `rail`, com/sem `aside` (inspetor ≥ xl), com/sem `tabBar` (< md)

## Props
`header` · `nav` · `navLabel` · `rail` · `railLabel` · `tabBar` · `tabBarLabel` · `aside` · `asideLabel` · `persistKey` · `footer` · `children` · `mainId` · `skipLabel` · `bleed` (tela cheia: `<main>` sem padding, ex.: `/polis/dashboard`)

## Estados
responsivo: < md tab bar e inspetor em bottom sheet; md sidebar em gaveta; lg sidebar fixa; xl sidebar e inspetor fixos, redimensionáveis

## Acessibilidade
Landmarks nativos (`banner`, `navigation`, `main`, `complementary`, `contentinfo`), skip link para `#mainId`.

## Medidas
Só tokens: `--shell-toolbar-h` (barra), `--shell-rail-w`, `--shell-sidebar-w`, `--shell-inspector-w` (com mínimo e máximo próprios) e `--gutter`. Ver `docs/design-system/app-shell.md`.

## Do
O app passa a marca e o menu; o shell não conhece rotas.

## Don't
Não declare cores/medidas no app para ajustar o shell: peça ao ui-builder.
